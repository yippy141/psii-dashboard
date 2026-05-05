#!/usr/bin/env python3
"""Generate PSII Core v2 robustness and sensitivity outputs.

This script reads the harmonized indicator table and scoring config, then writes
a sidecar robustness JSON file. It does not alter canonical score exports.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional

import pandas as pd

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from psii_core_v2_pipeline import (  # noqa: E402
    RecordResult,
    compute_dimension,
    compute_results,
    find_missing_indicators,
    get_export_rounding_decimals,
    load_json,
    validate_dataframe,
)

DEFAULT_INPUT = Path("data/harmonized/psii_core_v2_harmonized_2024_draft.csv")
DEFAULT_CONFIG = Path("config/psii_core_v2_scoring_config.json")
DEFAULT_OUTPUT = Path(
    "public/data/psii-core-v2-release-2026-1-2024-robustness.json"
)

ALTERNATIVE_WEIGHTS: Dict[str, Dict[str, float]] = {
    "equal_weight_score": {
        "governance": 1.0 / 3.0,
        "economic": 1.0 / 3.0,
        "information": 1.0 / 3.0,
    },
    "governance_heavy_score": {
        "governance": 0.70,
        "economic": 0.15,
        "information": 0.15,
    },
    "economic_heavy_score": {
        "governance": 0.25,
        "economic": 0.60,
        "information": 0.15,
    },
}


def maybe_round(value: Optional[float], decimals: int) -> Optional[float]:
    if value is None:
        return None
    return round(value, decimals)


def score_from_dimensions(
    dimension_scores: Dict[str, float],
    weights: Dict[str, float],
) -> float:
    return sum(weights[name] * dimension_scores[name] for name in weights)


def compute_dimension_scores(
    row: pd.Series,
    config: Dict[str, Any],
    dropped_indicator: Optional[str] = None,
) -> Optional[Dict[str, float]]:
    dimension_scores: Dict[str, float] = {}
    indicator_specs = config["indicators"]

    for dimension_name, indicator_names in config["dimensions"].items():
        active_indicators = [
            name for name in indicator_names if name != dropped_indicator
        ]
        if not active_indicators:
            return None

        if find_missing_indicators(row, active_indicators):
            return None

        dimension_scores[dimension_name] = compute_dimension(
            row,
            active_indicators,
            indicator_specs,
        )

    return dimension_scores


def complete_result_keys(results: Iterable[RecordResult]) -> set[tuple[str, int]]:
    return {
        (result.iso3, result.year)
        for result in results
        if result.score_status == "complete"
    }


def build_robustness_records(
    df: pd.DataFrame,
    config: Dict[str, Any],
) -> List[Dict[str, Any]]:
    validate_dataframe(df, config)
    canonical_results = compute_results(df, config, reference_year=None)
    canonical_by_key = {
        (result.iso3, result.year): result for result in canonical_results
    }
    complete_keys = complete_result_keys(canonical_results)
    decimals = get_export_rounding_decimals(config)
    indicator_names = list(config["indicators"].keys())
    canonical_weights = config["dimension_weights"]
    records: List[Dict[str, Any]] = []

    for _, row in df.sort_values(["year", "country_name"]).iterrows():
        key = (str(row["iso3"]), int(row["year"]))
        if key not in complete_keys:
            continue

        dimension_scores = compute_dimension_scores(row, config)
        if dimension_scores is None:
            continue

        alternative_scores = {
            name: score_from_dimensions(dimension_scores, weights)
            for name, weights in ALTERNATIVE_WEIGHTS.items()
        }

        leave_one_out_scores: List[float] = []
        for indicator_name in indicator_names:
            dropped_dimensions = compute_dimension_scores(
                row,
                config,
                dropped_indicator=indicator_name,
            )
            if dropped_dimensions is None:
                continue
            leave_one_out_scores.append(
                score_from_dimensions(dropped_dimensions, canonical_weights)
            )

        canonical_result = canonical_by_key[key]
        records.append(
            {
                "country_name": str(row["country_name"]),
                "iso3": key[0],
                "year": key[1],
                "canonical_score": maybe_round(
                    canonical_result.overall_score,
                    decimals,
                ),
                "dimensions": {
                    "governance": maybe_round(canonical_result.governance, decimals),
                    "economic": maybe_round(canonical_result.economic, decimals),
                    "information": maybe_round(canonical_result.information, decimals),
                },
                "equal_weight_score": maybe_round(
                    alternative_scores["equal_weight_score"],
                    decimals,
                ),
                "governance_heavy_score": maybe_round(
                    alternative_scores["governance_heavy_score"],
                    decimals,
                ),
                "economic_heavy_score": maybe_round(
                    alternative_scores["economic_heavy_score"],
                    decimals,
                ),
                "leave_one_out_min": maybe_round(min(leave_one_out_scores), decimals),
                "leave_one_out_max": maybe_round(max(leave_one_out_scores), decimals),
            }
        )

    return records


def build_payload(
    df: pd.DataFrame,
    config: Dict[str, Any],
    input_path: Path,
) -> Dict[str, Any]:
    records = build_robustness_records(df, config)
    years = sorted({record["year"] for record in records})

    return {
        "methodology_version": config["methodology_version"],
        "score_direction": config["score_direction"],
        "source_input": str(input_path),
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "reference_years": years,
        "sensitivity_definitions": {
            "equal_weight_score": "Governance, economic, and information dimensions weighted equally.",
            "governance_heavy_score": "Governance 70%, economic 15%, information 15%.",
            "economic_heavy_score": "Governance 25%, economic 60%, information 15%.",
            "leave_one_out_min": "Lowest canonical-weight score when any single core indicator is dropped.",
            "leave_one_out_max": "Highest canonical-weight score when any single core indicator is dropped.",
        },
        "records": records,
    }


def write_payload(payload: Dict[str, Any], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate PSII robustness outputs.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    config = load_json(args.config)
    df = pd.read_csv(args.input)
    payload = build_payload(df, config, args.input)
    write_payload(payload, args.output)


if __name__ == "__main__":
    main()
