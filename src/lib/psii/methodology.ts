/* Public methodology copy, held in one place so the methodology page, the
   explorer's methodology panel, and the country cards can never drift into
   telling readers three different stories. */

export const IDENTITY =
  "PSII Core v2 is an annual, versioned, cross-national structural index of how resilient a country is to undue private-sector influence in strategic and policy environments. It is a structural-conditions index, not a measure of influence events.";

export const SCORE_DIRECTION =
  "Higher score = more resilient, less structurally susceptible to undue private-sector influence.";

export const NORMALIZATION_NOTES = [
  "Provider 0 to 100 scales (WGI, CPI, RSF) are divided by 100.",
  "Provider 0 to 1 indices (V-Dem) are used as published.",
  "Vulnerability-oriented scales (political corruption, FDI restrictiveness, trade concentration) are inverted so that every indicator points the same way.",
  "Each dimension is the equal-weighted mean of its normalized indicators.",
  "No year-relative percentile scaling and no imputation are used for the public score.",
];

export type Caveat = {
  heading: string;
  body: string;
};

export const PUBLIC_CAVEATS: Caveat[] = [
  {
    heading: "Structural, not event-level",
    body: "A low score flags structural susceptibility. It does not prove that any company, oligarchic network, or foreign actor influenced a specific decision, crisis, or policy outcome. A high score does not imply immunity.",
  },
  {
    heading: "Governance-heavy by design",
    body: "The index is intentionally theory-led toward liberal-governance norms and is not weight-neutral. The governance dimension carries half the canonical score. Test the equal and governance-heavy weightings to see how much that assumption is doing.",
  },
  {
    heading: "Authoritarian comparability is imperfect",
    body: "Information-environment controls in authoritarian systems may be state-driven rather than privately driven, which complicates cross-regime comparison of that dimension.",
  },
  {
    heading: "Edition sensitivity",
    body: "WGI, V-Dem, and other providers revise their history. Scores can move between releases for a past year because a source was revised, not because conditions changed.",
  },
  {
    heading: "Revised economic dimension",
    body: "The v2 economic dimension retires the legacy Doing Business formulation. It is not numerically identical to the original published chapter table.",
  },
  {
    heading: "Small featured set",
    body: "This draft covers 16 countries. Percentiles, medians, and ranks describe that set only and will move as coverage widens.",
  },
];

export const RANK_CAUTION =
  "Ranks order the countries in this release only. Where score bands overlap, the ordering between neighbours is not resolved by the data.";
