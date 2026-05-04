# PSII v2 Next Actions

## Immediate goal

Build **PSII Core v2 for 2023 and 2024** under one frozen methodology and one frozen set of source vintages.

## Why 2024 is the current canonical target

As of May 2026, the source stack is sufficient for a canonical 2024 release but not yet for a clean canonical 2025 release.

## Execution order

1. Download the official source files for the frozen v2 indicators.
2. Build one harmonized country-year table for 2023 and 2024.
3. Freeze a release manifest with source versions, access dates, and any provider notes on revisions.
4. Run `psii_core_v2_pipeline.py` for 2023 and 2024.
5. Run robustness checks.
6. Publish `PSII Core v2 — Release 2026.1 (Reference year 2024)`.
7. Keep `PSII Published v1 (2023 archival)` live as a separate product.

## Practical website recommendation

Do **not** launch with a choropleth-only experience.

Launch with:

- a ranked comparison view,
- country cards,
- dimension drilldowns,
- completeness badges,
- methodology and release metadata,
- and a secondary map once coverage is broad enough.

## What to defer

- a canonical 2025 edition,
- real-time monitoring,
- any claim that the score measures realized influence events,
- and any attempt to patch legacy 2023 workbook issues into an annual series.
