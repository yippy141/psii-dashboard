export type ScoreDirection =
  "higher_is_more_resilient_less_structurally_susceptible";

export type ReleaseStatus = "sample" | "canonical" | "archival" | string;

export type ReleaseIndexEntry = {
  tag: string;
  file: string;
  status: ReleaseStatus;
};

export type ReleaseIndex = {
  current_canonical_release: string | null;
  current_display_release: string;
  releases: ReleaseIndexEntry[];
  status: string;
  message: string;
};

export type DimensionKey = "governance" | "economic" | "information";

export type DimensionScores = Record<DimensionKey, number | null>;

export type PsiiRecord = {
  country_name: string;
  iso3: string;
  year: number;
  score_status: "complete" | "incomplete" | string;
  overall_score: number | null;
  dimensions: DimensionScores;
  missing_indicators: string[];
};

export type PsiiRelease = {
  methodology_version: string;
  score_direction: ScoreDirection;
  release_tag: string;
  reference_year: number | null;
  generated_at_utc: string;
  dimension_weights: Record<DimensionKey, number>;
  coverage: {
    rows_total: number;
    rows_complete: number;
    rows_incomplete: number;
    coverage_ratio: number | null;
  };
  records: PsiiRecord[];
};

export type ReleaseContext = {
  index: ReleaseIndex;
  release: PsiiRelease;
  displayEntry: ReleaseIndexEntry;
  isSample: boolean;
};
