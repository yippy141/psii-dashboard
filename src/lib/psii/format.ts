import type { DimensionKey } from "./types";

export const dimensionLabels: Record<DimensionKey, string> = {
  governance: "Governance & elite capture",
  economic: "Economic structure & external dependence",
  information: "Information environment & media independence",
};

export function formatScore(value: number | null): string {
  if (value === null) {
    return "Not scored";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 3,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Fixed-width score for tabular display. Columns only align if every cell
    carries the same number of decimals, so this pads rather than trimming. */
export function formatFixed(value: number | null, decimals = 3): string {
  if (value === null || !Number.isFinite(value)) {
    return "—";
  }

  return value.toFixed(decimals);
}

/** Signed rank movement, e.g. "+2" / "-1" / "·" for no change. */
export function formatRankDelta(delta: number): string {
  if (delta === 0) {
    return "·";
  }

  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function formatPercent(value: number | null): string {
  if (value === null) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    style: "percent",
  }).format(value);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function formatIndicatorName(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
