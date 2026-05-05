from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from psii_core_v2_pipeline import (  # noqa: E402
    PSIICoreV2Error,
    RecordResult,
    build_output_payload,
    compute_results,
    get_display_rounding_decimals,
    get_export_rounding_decimals,
    load_json,
    validate_dataframe,
)

CONFIG_PATH = ROOT / "config" / "psii_core_v2_scoring_config.json"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "psii_core_v2_test_cases.csv"
MISSING_COLUMN_FIXTURE_PATH = (
    ROOT / "tests" / "fixtures" / "psii_core_v2_missing_required_column.csv"
)


@pytest.fixture()
def config() -> dict:
    return load_json(CONFIG_PATH)


def fixture_rows(*case_names: str) -> pd.DataFrame:
    df = pd.read_csv(FIXTURE_PATH)
    selected = df.loc[df["case"].isin(case_names)].copy()
    return selected.drop(columns=["case"])


def test_validate_dataframe_raises_for_missing_required_columns(config: dict) -> None:
    df = pd.read_csv(MISSING_COLUMN_FIXTURE_PATH)

    with pytest.raises(PSIICoreV2Error, match="missing required columns: ti_cpi"):
        validate_dataframe(df, config)


def test_validate_dataframe_raises_for_duplicate_iso_year(config: dict) -> None:
    df = fixture_rows("duplicate_a", "duplicate_b")

    with pytest.raises(PSIICoreV2Error, match="Duplicate iso3-year rows"):
        validate_dataframe(df, config)


def test_validate_dataframe_raises_for_bad_iso3_length(config: dict) -> None:
    df = fixture_rows("bad_iso")

    with pytest.raises(PSIICoreV2Error, match="ISO3 codes must be exactly 3 characters"):
        validate_dataframe(df, config)


def test_compute_results_raises_for_out_of_range_normalization(config: dict) -> None:
    df = fixture_rows("out_of_range")
    validate_dataframe(df, config)

    with pytest.raises(
        PSIICoreV2Error,
        match="ti_cpi expects a 0-100 value but received 101.0",
    ):
        compute_results(df, config, reference_year=2024)


def test_partial_missing_data_nulls_overall_and_only_affected_dimension(
    config: dict,
) -> None:
    df = fixture_rows("partial_missing")
    validate_dataframe(df, config)

    results = compute_results(df, config, reference_year=2024)

    assert len(results) == 1
    result = results[0]
    assert result.score_status == "incomplete"
    assert result.overall_score is None
    assert result.governance == pytest.approx(0.6625)
    assert result.economic is None
    assert result.information == pytest.approx(0.675)
    assert result.missing_indicators == ["oecd_fdi_restrictiveness"]


def test_complete_data_still_computes_overall_score(config: dict) -> None:
    df = fixture_rows("complete")
    validate_dataframe(df, config)

    results = compute_results(df, config, reference_year=2024)

    assert len(results) == 1
    result = results[0]
    assert result.score_status == "complete"
    assert result.governance == pytest.approx(0.6625)
    assert result.economic == pytest.approx(0.7666666666666666)
    assert result.information == pytest.approx(0.675)
    assert result.overall_score == pytest.approx(0.7008333333333333)
    assert result.missing_indicators == []


def test_export_rounding_uses_export_precision_not_display_precision(
    config: dict,
) -> None:
    assert get_display_rounding_decimals(config) == 3
    assert get_export_rounding_decimals(config) == 6

    payload = build_output_payload(
        [
            RecordResult(
                country_name="Fixture Precision",
                iso3="PXR",
                year=2024,
                score_status="complete",
                overall_score=0.123456789,
                governance=0.987654321,
                economic=0.555555555,
                information=0.333333333,
                missing_indicators=[],
            )
        ],
        config,
        release_tag="test-release",
        reference_year=2024,
    )

    record = payload["records"][0]
    assert record["overall_score"] == 0.123457
    assert record["dimensions"]["governance"] == 0.987654
    assert record["dimensions"]["economic"] == 0.555556
    assert record["dimensions"]["information"] == 0.333333
