# PSII explorer rebuild: review notes and next steps

Prepared 2026-08-05, after implementing the Claude Design explorer against the
live repo. Written to be handed to the PM chat.

Everything below is based on the 2026.1-draft release, 16 countries, reference
year 2024. Diagnostics on 16 observations are indicative, not conclusive. Where
a number would change a decision, it is flagged as needing the wider set.

---

## 1. What shipped

The explorer is now a real page in the Next.js app at `/explorer`, not a
standalone HTML prototype. It carries the design's information architecture:
weight sliders with four presets, a live ranked list with rank movement against
canonical, a score landscape plot with a selectable X axis, a country detail
panel with dimension and indicator drilldown, a sensitivity panel, a compare
mode, and full-screen data-table and methodology panels.

The site now uses the constitution's typography and tokens throughout: Newsreader
for the analytical voice, IBM Plex Sans for interface chrome, IBM Plex Mono for
the evidence layer, warm archival paper, one oxblood accent, hairline rules.

Build is clean: TypeScript, ESLint, and `next build` all pass, 23 static pages.

---

## 2. Where I overrode the design, and why

The design import was treated as a sketch, per constitution section 7. Six
changes were substantive rather than cosmetic.

**2.1 The data layer was rebuilt, not ported.**
The prototype carried a hand-copied table of all 16 countries' raw indicator
values in `psii/data.js`, plus its own re-implementation of the scoring formula.
That is a second source of truth that would silently drift from the Python
pipeline the first time a release is regenerated. The explorer now derives
indicator values from `config/psii_core_v2_scoring_config.json` and
`data/harmonized/*.csv`, the same two files the pipeline reads, and a build-time
gate compares the result against the published release JSON and the robustness
sidecar. If they disagree by more than 5e-6, the build fails with a per-country
diff. I verified the gate fires by tightening the tolerance and watching the
build refuse to complete.

The practical effect: the weight sliders recombine published dimension scores,
which reproduces the sidecar's equal, governance-heavy, and economic-heavy
columns exactly. No number on screen is an independent opinion about a score.

**2.2 The radar chart was replaced with bars.**
With three dimensions a radar is a triangle whose apparent area is driven by the
arbitrary order of the axes, and area grows with the square of the value. Three
bars on a shared zero-anchored 0 to 1 track let a reader compare the numbers
that actually exist. Compare mode uses small multiples for the same reason,
which also removes the need for per-country colours.

**2.3 Truncated axes were removed.**
The prototype drew rank bars and the sensitivity track on a 0.40 to 0.90 domain.
Scores span roughly 0.45 to 0.88, so that choice roughly tripled the apparent
spread between countries. Bars now start at zero. The sensitivity strip keeps a
zoomed domain because it plots an interval rather than a length from zero, and
its endpoints are labelled so the zoom is visible.

**2.4 Colour was cut back to two jobs.**
The prototype coloured scatter points by score, which the Y axis already encodes,
and rank bars by score, which bar length already encodes. Colour now does
magnitude (one oxblood hue) and emphasis (selected in accent, everything else in
warm grey). Separately: the constitution's palette cannot supply three
CVD-safe categorical hues for the three dimensions. Oxblood and ochre separate by
only dE 10.1 under normal vision against a floor of 15, and the teal token is
below the chroma floor and reads grey. Dimensions are therefore encoded by
position and label. The one place three fills abut, the weight-mix bar, uses a
single-hue ordinal ramp validated for monotone lightness and step separation.

**2.5 Leave-one-out is read from the sidecar, not recomputed.**
The prototype recomputed leave-one-indicator-out live at whatever weights were on
screen. That produces a figure the project has never published and could not cite.
The panel now shows the published canonical-weight range and says so.

**2.6 The draft banner stayed a full band.**
The design demoted it to a small chip in the header. Not presenting provisional
data as final is the discipline this whole product is built around, and a chip
crops out of a screenshot. It is restored to a band, styled archival rather than
alarm-coloured so it can sit on every page without shouting.

Smaller changes: explorer state moved from `localStorage` to the URL, so a shared
link carries its weighting and a fresh visit always starts canonical rather than
inheriting whatever the last visitor dragged a slider to; the layout is responsive
instead of the prototype's 1200px minimum with horizontal scroll; and a
"read the rank loosely" note names the countries whose published score bands
overlap the selected one.

---

## 3. Defects found in the existing repo

**3.1 The methodology page described a different model than the pipeline runs.**
It listed four economic indicators, including UNCTAD export market concentration
and import market concentration. The scoring config uses three: FDI
restrictiveness, export product concentration, import product concentration. For
an index whose entire proposition is methodological transparency, a methodology
page that does not match the code is the most damaging class of error available.
Fixed by generating the page from the scoring config, so the two cannot diverge
again.

**3.2 Fonts had been replaced with Arial.**
Commit `05df038` stripped `next/font` and set Arial and Courier New to get a
production build passing. Arial and Geist are both on the constitution's banned
list. Restored to Newsreader, Plex Sans, and Plex Mono.

Worth flagging to whoever wrote the note in `AGENTS.md`: the sandbox *can* fetch
Google Fonts. The build completed and self-hosted 24 woff2 files. The environment
limit that note describes may be stale, or may be intermittent. Either way the
workaround it was protecting against is no longer needed.

**3.3 A stale column contradicts the release on its face.**
`data/harmonized/psii_core_v2_harmonized_2024_draft.csv` still carries
`available_required_count_canonical_2024_mapping = 11` and a
`missing_required_canonical_2024_mapping` column naming
`unctad_export_product_concentration`, `unctad_export_market_concentration`, and
`unctad_import_market_concentration` as missing. The first of those is present in
the file, and the other two are not in the current config at all. Meanwhile the
release reports 16 of 16 rows complete at coverage 1.00.

Nothing downstream reads those columns, so no score is wrong. But a red-teamer
opening the harmonized table will see "11 of 13 required" next to a claim of full
coverage. Regenerate or drop the columns before any public release.

**3.4 Unused dependencies.**
`plotly.js` and `react-plotly.js` were in `package.json` and never imported.
Removed. The charts are hand-built SVG, which suits the aesthetic better anyway.

**3.5 The Python test suite cannot currently run.**
`.venv` has no `pytest` installed, so `python -m pytest tests/` fails immediately.
The tests themselves look fine; the environment is incomplete. I did not touch
any Python, config, or data file, so the pipeline is unchanged.

---

## 4. Construct findings worth a strategy conversation

These came out of building the sensitivity panel. They are the most important
thing in this document.

**4.1 The 35% economic weight buys 7.6% of the ranking.**

Decomposing the variance of the final score across the 16 countries:

| Dimension | Nominal weight | Share of score variance |
|---|---|---|
| Governance | 50% | 69.5% |
| Economic | 35% | 7.6% |
| Information | 15% | 22.9% |

The economic dimension scores range only 0.742 to 0.941 (sd 0.057), against
governance 0.273 to 0.832 (sd 0.188) and information 0.096 to 0.879 (sd 0.242).
Almost every country scores high on economic structure, so it acts as a near
constant offset rather than a discriminator.

Consequence: the Spearman rank correlation between the full PSII and the
governance dimension used alone is **0.909**. The published index is, in ranking
terms, close to a governance index with an information adjustment.

This is not necessarily wrong. But the methodology page tells a reader that
economic structure is the second most important input, and the data says it is
the least influential of the three. That gap is exactly what a critic will find.
Either the framing should say so plainly, or the economic dimension needs
indicators that actually separate countries.

**4.2 The economic dimension may be measuring economy size.**
Two of its three indicators are UNCTAD trade concentration measures. Large
diversified economies score well close to mechanically. Brazil scores 0.893 on
economic structure while scoring 0.494 on governance. It is worth asking directly
whether "broad export base" is evidence of resilience to undue private-sector
influence, or a proxy for GDP.

**4.3 Governance triple-counts corruption.**
Six indicator pairs inside the governance dimension correlate at r >= 0.95.
WGI control of corruption and the TI CPI correlate at **r = +0.996**, which is
close to mechanical, since CPI feeds the WGI construct. An equal-weighted mean of
8 indicators that measure perhaps 2 or 3 distinct constructs gives corruption
roughly triple representation.

**4.4 The information dimension is effectively one indicator.**
V-Dem freedom of expression and the RSF press freedom score correlate at
r = +0.92 across these 16 countries.

**4.5 Per-indicator leverage is uneven by a factor of nearly two.**
One economic indicator carries 11.67% of the total score. One governance
indicator carries 6.25%. One information indicator carries 7.50%. This is a
direct consequence of equal-weighting within dimensions of very different sizes,
and it is why the leave-one-out range is widest when an economic indicator is
dropped.

---

## 5. Gaps against the constitution

The largest one: **the evidence contract is not implemented in the product.**
Constitution section 5 specifies SourceDrawer, SourceCite, ConfidenceBadge,
StatusTag, EntityChip, and MethodologyLink as shared primitives. PSII currently
has StatusTag (added in this pass) and MethodologyLink. There is no source-record
layer in the UI at all. An indicator shows a provider name and nothing else: no
URL, no provider version, no access date, no locator.

The data for this already exists. `docs/releases/source_manifest_2026_1_draft.csv`
carries provider, dataset name, provider version, source year, URL, access date,
raw file name, licence notes, and the PSII fields each source feeds. It is simply
not surfaced anywhere. Wiring that manifest into a SourceDrawer behind each
indicator is probably the highest credibility-per-hour work available, and it is
what would let PSII claim rule zero: every public claim traces to a source record.

Two smaller gaps: dark mode is specified in the constitution but only the header
rail currently uses the deep-water register, and there is no automated
accessibility check in CI.

---

## 6. Suggested sequence

Ordered by credibility gained per unit of effort.

1. Regenerate or drop the stale completeness columns in the harmonized table
   (section 3.3). Small, and it removes a self-contradiction in a public file.
2. Reinstall the Python dev environment so the test suite runs again (3.5).
3. Decide the economic-dimension question (4.1, 4.2). This is a methodology
   decision, not an engineering one, and it should be settled before a canonical
   release freezes the weights. Options: keep 35% and state the variance finding
   openly in the caveats, reweight, or replace the trade-concentration indicators
   with measures that discriminate.
4. Wire the source manifest into a SourceDrawer (section 5).
5. Decide whether the public release presents ranks or bands. The overlap note I
   added already shows Germany's band overlapping the UK and the US at rank 1.
   With 16 countries and score gaps below the sensitivity band, tiers are more
   defensible than an ordered list of 16.
6. Set a coverage target for canonical 2026.1. Percentiles, medians, and ranks in
   the explorer are all set-relative, and every one of them becomes more
   meaningful somewhere around 50 to 60 countries.
7. Address indicator redundancy inside governance and information (4.3, 4.4),
   either by weighting within dimensions or by dropping near-duplicates.

Items 1 and 2 are chores. Items 3 and 5 are the ones that decide whether the
first canonical release survives contact with a hostile reader.

---

## 7. Open questions I could not resolve from the repo

- Is the 50/35/15 weighting theory-led and fixed, or is it still open? The
  charter language reads fixed, but the variance finding in 4.1 argues for
  revisiting it.
- What blocks a canonical 2024 release? `psii_v2_next_actions.md` lists the steps
  and the data appears complete, but `current_canonical_release` is still null.
- Is the region label list mine to own? I added a display-only ISO3 to region map
  in `src/lib/psii/model.ts` because the harmonized table has no region column.
  It never touches a score, but if regions are meant to be part of the release
  contract they should move into the pipeline.
