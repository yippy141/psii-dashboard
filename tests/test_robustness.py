from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from generate_robustness import (  # noqa: E402
    build_payload,
    build_robustness_records,
    write_payload,
)
from psii_core_v2_pipeline import load_json  # noqa: E402

CONFIG_PATH = ROOT / "config" / "psii_core_v2_scoring_config.json"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "psii_core_v2_test_cases.csv"


@pytest.fixture()
def config() -> dict:
    return load_json(CONFIG_PATH)


def fixture_rows(*case_names: str) -> pd.DataFrame:
    df = pd.read_csv(FIXTURE_PATH)
    selected = df.loc[df["case"].isin(case_names)].copy()
    return selected.drop(columns=["case"])


def test_build_robustness_records_skips_incomplete_rows(config: dict) -> None:
    df = fixture_rows("complete", "partial_missing")

    records = build_robustness_records(df, config)

    assert len(records) == 1
    assert records[0]["iso3"] == "TST"


def test_build_robustness_records_computes_sensitivity_scores(config: dict) -> None:
    df = fixture_rows("complete")

    record = build_robustness_records(df, config)[0]

    assert record["canonical_score"] == pytest.approx(0.700833)
    assert record["dimensions"] == {
        "governance": pytest.approx(0.6625),
        "economic": pytest.approx(0.766667),
        "information": pytest.approx(0.675),
    }
    assert record["equal_weight_score"] == pytest.approx(0.701389)
    assert record["governance_heavy_score"] == pytest.approx(0.68)
    assert record["economic_heavy_score"] == pytest.approx(0.726875)
    assert record["leave_one_out_min"] == pytest.approx(0.6775)
    assert record["leave_one_out_max"] == pytest.approx(0.73)


def test_write_payload_creates_json_without_touching_canonical_outputs(
    config: dict,
    tmp_path: Path,
) -> None:
    df = fixture_rows("complete")
    payload = build_payload(df, config, Path("fixture.csv"))
    output_path = tmp_path / "robustness.json"

    write_payload(payload, output_path)

    written = json.loads(output_path.read_text(encoding="utf-8"))
    assert written["source_input"] == "fixture.csv"
    assert written["records"][0]["iso3"] == "TST"
    assert not (tmp_path / "psii-core-v2-release-2026-1-2024-draft.json").exists()
