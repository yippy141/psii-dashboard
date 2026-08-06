/* Pure scoring helpers. No filesystem access, safe to import from client
   components. Every function here is a recombination of dimension scores that
   the Python pipeline already published: it never re-derives a score from raw
   indicators, so the explorer cannot drift from the release. */

import type { DimensionKey } from "./types";

export const DIMENSION_ORDER: DimensionKey[] = [
  "governance",
  "economic",
  "information",
];

export type Weights = Record<DimensionKey, number>;

export type WeightPreset = {
  key: string;
  label: string;
  sub: string;
  weights: Weights;
  /** Field on the published robustness record this preset corresponds to. */
  publishedField:
    | "canonical_score"
    | "equal_weight_score"
    | "governance_heavy_score"
    | "economic_heavy_score";
};

/* The four presets are exactly the weightings the robustness sidecar
   publishes, so every preset reading in the UI is a published number. */
export const WEIGHT_PRESETS: WeightPreset[] = [
  {
    key: "canonical",
    label: "Canonical",
    sub: "50 / 35 / 15",
    weights: { governance: 0.5, economic: 0.35, information: 0.15 },
    publishedField: "canonical_score",
  },
  {
    key: "equal",
    label: "Equal",
    sub: "33 / 33 / 33",
    weights: { governance: 1 / 3, economic: 1 / 3, information: 1 / 3 },
    publishedField: "equal_weight_score",
  },
  {
    key: "governance",
    label: "Governance-heavy",
    sub: "70 / 15 / 15",
    weights: { governance: 0.7, economic: 0.15, information: 0.15 },
    publishedField: "governance_heavy_score",
  },
  {
    key: "economic",
    label: "Economic-heavy",
    sub: "25 / 60 / 15",
    weights: { governance: 0.25, economic: 0.6, information: 0.15 },
    publishedField: "economic_heavy_score",
  },
];

export const CANONICAL_PRESET = WEIGHT_PRESETS[0];

export function normalizeWeights(raw: Weights): Weights {
  const total =
    raw.governance + raw.economic + raw.information || 1;

  return {
    governance: raw.governance / total,
    economic: raw.economic / total,
    information: raw.information / total,
  };
}

/** Weighted mean of the published dimension scores. */
export function weightedScore(
  dimensions: Record<DimensionKey, number>,
  weights: Weights,
): number {
  const total = weights.governance + weights.economic + weights.information;

  if (total === 0) {
    return 0;
  }

  return (
    (weights.governance * dimensions.governance +
      weights.economic * dimensions.economic +
      weights.information * dimensions.information) /
    total
  );
}

/** Returns the preset key whose normalized weights match, else "custom". */
export function detectPreset(raw: Weights): string {
  const normalized = normalizeWeights(raw);

  const match = WEIGHT_PRESETS.find((preset) =>
    DIMENSION_ORDER.every(
      (dimension) =>
        Math.abs(normalized[dimension] - preset.weights[dimension]) < 0.005,
    ),
  );

  return match?.key ?? "custom";
}

export function isCanonical(raw: Weights): boolean {
  return detectPreset(raw) === "canonical";
}

export type RankedEntry<T> = {
  item: T;
  score: number;
  rank: number;
};

/** Ranks descending by score. Rank 1 is the most resilient. Ties share a rank. */
export function rankBy<T>(
  items: T[],
  score: (item: T) => number,
): RankedEntry<T>[] {
  const scored = items
    .map((item) => ({ item, score: score(item), rank: 0 }))
    .sort((a, b) => b.score - a.score);

  scored.forEach((entry, index) => {
    const previous = scored[index - 1];
    entry.rank =
      previous && Math.abs(previous.score - entry.score) < 1e-9
        ? previous.rank
        : index + 1;
  });

  return scored;
}

/** Share of `values` strictly below `value`, as a 0-1 fraction. */
export function percentileOf(values: number[], value: number): number {
  if (values.length < 2) {
    return 0;
  }

  const below = values.filter((candidate) => candidate < value).length;

  return below / (values.length - 1);
}

export function median(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}
