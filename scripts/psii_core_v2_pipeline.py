#!/usr/bin/env python3
"""Compute PSII Core v2 scores from a harmonized country-year indicator table.

Input expectations
------------------
A single CSV in wide format with one row per country-year and at least these columns:

    country_name, iso3, year,
    wgi_control_of_corruption,
    wgi_rule_of_law,
    wgi_regulatory_quality,
    wgi_government_effectiveness,
    wgi_voice_accountability,
    vdem_egalitarian_democracy,
    vdem_political_corruption,
    ti_cpi,
    oecd_fdi_restrictiveness,
    unctad_export_product_concentration,
    unctad_export_market_concentration,
    unctad_import_market_concentration,
    vdem_freedom_expression,
    rsf_press_freedom

The script does not fetch raw source data and does not perform hidden imputation.
For canonical public releases, country-years with missing core indicators are marked
incomplete and receive null scores.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd


class PSIICoreV2Error(RuntimeError):
    """Raised for configuration or data validation errors."""


@dataclass
class RecordResult:
    country_name: str
    iso3: str
    year: int
    score_status: str
    overall_score: Optional[float]
    governance: Optional[float]
    economic: Optional[float]
    information: Optional[float]
    missing_indicators: List[str]

    def to_flat_dict(self, decimals: int) -> Dict[str, Any]:
        def maybe_round(value: Optional[float]) -> Optional[float]:
            if value is None:
                return None
            return round(value, decimals)

        return {
            "country_name": self.country_name,
            "iso3": self.iso3,
            "year": self.year,
            "score_status": self.score_status,
            "overall_score": maybe_round(self.overall_score),
            "governance": maybe_round(self.governance),
            "economic": maybe_round(self.economic),
            "information": maybe_round(self.information),
            "missing_indicators": ";".join(self.missing_indicators),
        }

    def to_json_dict(self, decimals: int) -> Dict[str, Any]:
        def maybe_round(value: Optional[float]) -> Optional[float]:
            if value is None:
                return None
            return round(value, decimals)

        return {
            "country_name": self.country_name,
            "iso3": self.iso3,
            "year": self.year,
            "score_status": self.score_status,
            "overall_score": maybe_round(self.overall_score),
            "dimensions": {
                "governance": maybe_round(self.governance),
                "economic": maybe_round(self.economic),
                "information": maybe_round(self.information),
            },
            "missing_indicators": self.missing_indicators,
        }


def load_json(path: Path) -> Dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def get_display_rounding_decimals(config: Dict[str, Any]) -> int:
    """Return UI-oriented display precision for consumers that need it."""
    return int(config.get("display_rounding_decimals", 3))


def get_export_rounding_decimals(config: Dict[str, Any]) -> int:
    """Return public export precision, keeping legacy configs compatible."""
    return int(
        config.get(
            "export_rounding_decimals",
            config.get("public_rounding_decimals", 6),
        )
    )


def normalize_value(raw: float, transform: str, indicator_name: str) -> float:
    """Normalize a raw value to a resilience-oriented 0-1 scale."""
    if raw is None or (isinstance(raw, float) and math.isnan(raw)):
        raise PSIICoreV2Error(f"Cannot normalize missing value for {indicator_name}.")

    if transform == "scale_100":
        if raw < 0 or raw > 100:
            raise PSIICoreV2Error(
                f"{indicator_name} expects a 0-100 value but received {raw}."
            )
        return raw / 100.0

    if transform == "pass_unit":
        if raw < 0 or raw > 1:
            raise PSIICoreV2Error(
                f"{indicator_name} expects a 0-1 value but received {raw}."
            )
        return raw

    if transform == "invert_unit":
        if raw < 0 or raw > 1:
            raise PSIICoreV2Error(
                f"{indicator_name} expects a 0-1 value but received {raw}."
            )
        return 1.0 - raw

    raise PSIICoreV2Error(f"Unsupported transform {transform!r} for {indicator_name}.")


def validate_dataframe(df: pd.DataFrame, config: Dict[str, Any]) -> None:
    required_columns = list(config["required_key_columns"])
    required_columns.extend(config["indicators"].keys())

    missing_columns = [column for column in required_columns if column not in df.columns]
    if missing_columns:
        raise PSIICoreV2Error(
            "Input CSV is missing required columns: " + ", ".join(missing_columns)
        )

    dupes = df.duplicated(subset=["iso3", "year"], keep=False)
    if dupes.any():
        duplicate_rows = df.loc[dupes, ["country_name", "iso3", "year"]]
        raise PSIICoreV2Error(
            "Duplicate iso3-year rows detected:\n"
            + duplicate_rows.to_string(index=False)
        )

    bad_iso3 = df["iso3"].astype(str).str.len() != 3
    if bad_iso3.any():
        rows = df.loc[bad_iso3, ["country_name", "iso3", "year"]]
        raise PSIICoreV2Error(
            "ISO3 codes must be exactly 3 characters:\n" + rows.to_string(index=False)
        )


def find_missing_indicators(row: pd.Series, indicator_names: List[str]) -> List[str]:
    missing: List[str] = []
    for name in indicator_names:
        value = row[name]
        if pd.isna(value):
            missing.append(name)
    return missing


def validate_present_indicator_values(
    row: pd.Series,
    indicator_names: List[str],
    indicator_specs: Dict[str, Dict[str, Any]],
) -> None:
    """Validate ranges for non-missing indicators without imputing missing ones."""
    for name in indicator_names:
        value = row[name]
        if pd.isna(value):
            continue

        transform = indicator_specs[name]["transform"]
        normalize_value(float(value), transform, name)


def compute_dimension(
    row: pd.Series,
    indicator_names: List[str],
    indicator_specs: Dict[str, Dict[str, Any]],
) -> float:
    values: List[float] = []
    for name in indicator_names:
        raw = float(row[name])
        transform = indicator_specs[name]["transform"]
        normalized = normalize_value(raw, transform, name)
        values.append(normalized)
    return sum(values) / len(values)


def compute_results(
    df: pd.DataFrame,
    config: Dict[str, Any],
    reference_year: Optional[int],
) -> List[RecordResult]:
    indicator_specs = config["indicators"]
    dimension_map = config["dimensions"]
    weights = config["dimension_weights"]

    all_indicator_names = list(indicator_specs.keys())
    results: List[RecordResult] = []

    if reference_year is not None:
        df = df.loc[df["year"] == reference_year].copy()

    df = df.sort_values(["year", "country_name"], ascending=[True, True]).copy()

    for _, row in df.iterrows():
        missing = find_missing_indicators(row, all_indicator_names)
        validate_present_indicator_values(row, all_indicator_names, indicator_specs)

        dimension_scores: Dict[str, Optional[float]] = {}
        for dimension_name, indicator_names in dimension_map.items():
            dimension_missing = find_missing_indicators(row, indicator_names)
            if dimension_missing:
                dimension_scores[dimension_name] = None
                continue

            dimension_scores[dimension_name] = compute_dimension(
                row,
                indicator_names,
                indicator_specs,
            )

        if missing:
            score_status = "incomplete"
            overall = None
        else:
            score_status = "complete"
            overall = (
                weights["governance"] * dimension_scores["governance"]
                + weights["economic"] * dimension_scores["economic"]
                + weights["information"] * dimension_scores["information"]
            )

        results.append(
            RecordResult(
                country_name=str(row["country_name"]),
                iso3=str(row["iso3"]),
                year=int(row["year"]),
                score_status=score_status,
                overall_score=overall,
                governance=dimension_scores["governance"],
                economic=dimension_scores["economic"],
                information=dimension_scores["information"],
                missing_indicators=missing,
            )
        )

    results.sort(
        key=lambda item: (
            item.score_status != "complete",
            -(item.overall_score if item.overall_score is not None else -999.0),
            item.country_name,
        )
    )
    return results


def build_output_payload(
    results: List[RecordResult],
    config: Dict[str, Any],
    release_tag: str,
    reference_year: Optional[int],
) -> Dict[str, Any]:
    decimals = get_export_rounding_decimals(config)
    total = len(results)
    complete = sum(1 for result in results if result.score_status == "complete")
    incomplete = total - complete

    return {
        "methodology_version": config["methodology_version"],
        "score_direction": config["score_direction"],
        "release_tag": release_tag,
        "reference_year": reference_year,
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "dimension_weights": config["dimension_weights"],
        "coverage": {
            "rows_total": total,
            "rows_complete": complete,
            "rows_incomplete": incomplete,
            "coverage_ratio": round((complete / total), 6) if total else None,
        },
        "records": [record.to_json_dict(decimals) for record in results],
    }


def write_outputs(
    results: List[RecordResult],
    config: Dict[str, Any],
    output_json: Path,
    output_csv: Optional[Path],
    release_tag: str,
    reference_year: Optional[int],
) -> None:
    decimals = get_export_rounding_decimals(config)
    payload = build_output_payload(results, config, release_tag, reference_year)

    with output_json.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)

    if output_csv is not None:
        flat = pd.DataFrame([record.to_flat_dict(decimals) for record in results])
        flat.to_csv(output_csv, index=False)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Compute PSII Core v2 scores.")
    parser.add_argument(
        "--input",
        required=True,
        help="Path to a harmonized wide CSV with one row per country-year.",
    )
    parser.add_argument(
        "--config",
        required=True,
        help="Path to the PSII Core v2 scoring configuration JSON.",
    )
    parser.add_argument(
        "--output-json",
        required=True,
        help="Path to the JSON score export.",
    )
    parser.add_argument(
        "--output-csv",
        required=False,
        default=None,
        help="Optional path to a flat CSV score export.",
    )
    parser.add_argument(
        "--reference-year",
        type=int,
        required=False,
        default=None,
        help="Optional year filter. If omitted, all years in the input are processed.",
    )
    parser.add_argument(
        "--release-tag",
        required=True,
        help="Public release tag, for example 2026.1.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    input_path = Path(args.input)
    config_path = Path(args.config)
    output_json = Path(args.output_json)
    output_csv = Path(args.output_csv) if args.output_csv else None

    config = load_json(config_path)
    df = pd.read_csv(input_path)
    validate_dataframe(df, config)
    results = compute_results(df, config, args.reference_year)
    write_outputs(results, config, output_json, output_csv, args.release_tag, args.reference_year)


if __name__ == "__main__":
    main()
