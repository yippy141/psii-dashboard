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
