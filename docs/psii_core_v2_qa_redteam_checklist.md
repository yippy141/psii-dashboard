# PSII Core v2 QA + Red-Team Checklist

Use this before every public release.

## A. Release discipline

- [ ] Freeze a release tag, e.g. `2026.1`.
- [ ] Freeze a reference year, e.g. `2024`.
- [ ] Freeze one source edition / revision per provider.
- [ ] Record source URLs, access dates, and any provider notes about revisions.
- [ ] Confirm that no mixed-year inputs entered the **canonical** release.

## B. Data engineering QA

- [ ] Confirm one row per `iso3 + year`.
- [ ] Confirm country names are only display labels; `iso3` is canonical.
- [ ] Run duplicate check.
- [ ] Run missingness report by indicator and country-year.
- [ ] Confirm that incomplete country-years have null scores and explicit missing-indicator lists.
- [ ] Confirm no silent carry-forward values were used.
- [ ] Confirm all normalized values are in the 0-1 range.

## C. Construct QA

- [ ] Verify score direction in all documentation: higher = more resilient / less structurally susceptible.
- [ ] Verify that context metrics such as `trade_percent_gdp` are not accidentally included in the core score.
- [ ] Verify that Dim2 uses the revised v2 indicators, not the legacy EODB formulation.
- [ ] Verify that the website clearly distinguishes `PSII Published v1` from `PSII Core v2`.

## D. Sensitivity and robustness

- [ ] Run equal-weight sensitivity test across dimensions.
- [ ] Run at least one alternative weighting scheme emphasizing each dimension.
- [ ] Run leave-one-indicator-out tests.
- [ ] Check whether featured-country rank ordering is stable under plausible weight changes.
- [ ] Flag countries whose scores move materially under alternative weights.

## E. Edition drift checks

- [ ] Document whether the new release uses revised WGI history.
- [ ] Document the V-Dem version used.
- [ ] Document whether the OECD FDIRRI series changed or was refreshed.
- [ ] Compare previous-release and current-release scores for the same past year and explain large deltas.

## F. Red-team questions to ask before publishing

### 1. Precision theater
- [ ] Are we showing too many decimal places?
- [ ] Does the UI imply certainty that the methodology cannot support?

### 2. Causal overclaiming
- [ ] Does any copy imply that a low score proves actual elite capture or foreign influence in that year?
- [ ] Does any copy imply that a high score proves immunity?

### 3. Regime comparability
- [ ] Have we warned that information-environment comparisons can be less clean in authoritarian contexts because controls may be state-driven rather than privately driven?

### 4. Coverage bias
- [ ] Are map colors or rankings hiding the fact that some countries are excluded or incomplete?
- [ ] Is the map only shown for a country universe that is sufficiently covered to avoid a misleading visual?

### 5. Concept drift
- [ ] Are users being told that PSII Core v2 is a revised methodology and not numerically identical to the chapter table?

### 6. Source dependence
- [ ] Could the score move substantially because a provider revised historical data rather than because the country changed?
- [ ] If yes, is that disclosed in release notes?

## G. Minimum public metadata to expose on the site

- [ ] methodology version
- [ ] release tag
- [ ] reference year
- [ ] score direction
- [ ] completeness badge
- [ ] indicator list
- [ ] caveat paragraph
