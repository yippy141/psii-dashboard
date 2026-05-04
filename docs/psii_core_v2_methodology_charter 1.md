# PSII Core v2 Methodology Charter

## 1. Product identity

**PSII Core v2** is an annual, versioned, cross-national structural index of how resilient a country is to undue private-sector influence in strategic and policy environments.

### Interpretation

- **Higher score = more resilient / less structurally susceptible** to undue private-sector influence.
- **Lower score = more structurally vulnerable** to elite capture, external commercial leverage, or manipulation of the information environment.

### Not claimed

PSII Core v2 is **not** a direct measure of how much influence any company, oligarchic network, or foreign commercial actor actually exercised in a specific crisis or year. It is a structural conditions index.

## 2. Why v2 exists

The chapter and workbook are suitable as the starting point for a research contribution, but they are not sufficient as a year-to-year public index without revision. The annual product therefore separates into:

- **PSII-Published v1**: archival 2023 edition tied to the publication.
- **PSII Core v2**: revised annual implementation for the site.

This preserves the publication while allowing a more rigorous public series.

## 3. Annual release rules

### 3.1 Canonical release rule

A public **canonical** PSII release is only published when all **core indicators** are available for the same reference year.

- Example: `PSII Core v2 — Release 2026.1 (Reference year 2024)`.
- No mixed-year composite is allowed in the canonical release.

### 3.2 Provisional monitor rule

If you later want a near-real-time monitor, it must be labeled **provisional** and may use mixed-year source data. It must never replace the canonical annual release.

### 3.3 One source vintage per release

Each public release must freeze one source edition or revision for each provider and recompute the full back-series in scope from those frozen inputs.

This matters because several providers revise historical data.

### 3.4 Missing-data rule

- **No hidden imputation** in the canonical release.
- A country-year with any missing core indicator receives:
  - `score_status = incomplete`
  - null overall score
  - null dimension scores that cannot be computed fully
  - an explicit list of missing indicators

### 3.5 Country key rule

Every row must use:

- `country_name`
- `iso3`
- `year`

Country names are display labels only. `iso3 + year` is the canonical record key.

## 4. Indicator architecture

Dimension weights preserve the chapter's theory-first emphasis while making the economic dimension annualizable.

## 4.1 Governance & elite capture (50%)

Equal-weighted average of the following normalized indicators:

1. WGI Control of Corruption
2. WGI Rule of Law
3. WGI Regulatory Quality
4. WGI Government Effectiveness
5. WGI Voice and Accountability
6. V-Dem Egalitarian Democracy Index
7. V-Dem Political Corruption Index (inverted)
8. Transparency International CPI

### Governance normalization

- WGI indicators: use the **WGI absolute 0-100 scale** from the current WGI revision, then divide by 100.
- V-Dem egalitarian democracy: use the 0-1 index as provided.
- V-Dem political corruption: invert the 0-1 index so higher means cleaner / more resilient.
- TI CPI: divide by 100.

## 4.2 Economic structure & external dependence (35%)

The original EODB-based formulation is retired in Core v2.

Equal-weighted average of the following normalized indicators:

1. OECD FDI Regulatory Restrictiveness Index (inverted)
2. UNCTAD export product concentration index (inverted)
3. UNCTAD export market concentration index (inverted)
4. UNCTAD import market concentration index (inverted)

### Why this change

This redesign keeps the spirit of the chapter's economic dimension while removing dependence on the discontinued Doing Business series and replacing it with annual, conceptually cleaner measures of:

- openness to foreign investment,
- concentration of export structure,
- dependence on a narrow set of export markets, and
- dependence on a narrow set of import suppliers.

### Economic normalization

- OECD FDIRRI: invert the 0-1 score.
- UNCTAD concentration indices: invert the 0-1 score.

### Context metric, not core score

- World Bank `Trade (% of GDP)` is retained as a **contextual profile metric**, not part of the v2 core score.
- B-READY is also retained as a **context metric / future candidate**, not a current core indicator, because coverage is still rolling out and does not yet align with the comparison universe.

## 4.3 Information environment & media independence (15%)

Equal-weighted average of:

1. V-Dem Freedom of Expression and Alternative Sources of Information
2. RSF Press Freedom Index

### Information normalization

- V-Dem freedom of expression: use the 0-1 index as provided.
- RSF Press Freedom Index: divide the 0-100 score by 100.

## 5. Score formula

### 5.1 Dimension formula

Each dimension is the arithmetic mean of its component indicators after normalization.

### 5.2 Overall formula

```text
PSII Core v2 = 0.50 * Governance + 0.35 * Economic + 0.15 * Information
```

### 5.3 Precision rule

- Internal calculations may use full floating-point precision.
- Public exports should round to **6 decimal places**.

## 6. Normalization principles

PSII Core v2 avoids year-relative percentile scaling for the public score, because percentile-based transformations are harder to interpret across time.

Preferred transformations:

- provider-defined 0-100 scales -> divide by 100
- provider-defined 0-1 scales -> use as-is
- vulnerability-style 0-1 scales -> invert to resilience orientation

## 7. Validation and publication requirements

Every public release must ship with:

1. methodology version
2. release tag
3. reference year
4. source manifest with provider versions and access dates
5. country coverage summary
6. missing-data list
7. robustness appendix

### Minimum robustness appendix

At minimum publish:

- weight sensitivity checks
- leave-one-indicator-out checks
- rank stability for the featured comparison set
- coverage and missingness summary

## 8. Red-team caveats that must stay public

1. **Structural, not event-level**: the score does not prove who influenced whom.
2. **Governance-heavy by design**: the index is intentionally theory-led, not neutral with respect to liberal governance norms.
3. **Authoritarian comparability remains imperfect**: information controls in authoritarian systems may be more state-driven than privately driven.
4. **Edition sensitivity matters**: WGI, V-Dem, and other providers revise history, so scores can change across PSII releases even for past years.
5. **Economic dimension is revised**: PSII Core v2 is not numerically identical to the chapter table and should not be presented as such.

## 9. Recommended website labeling

Use clear labels everywhere:

- `PSII Published v1 (2023 archival)`
- `PSII Core v2 (annual structural index)`

For the map or comparison explorer, show:

- score
- dimension breakdown
- completeness badge
- methodology version
- reference year
- country note when coverage is incomplete or comparability is weaker
