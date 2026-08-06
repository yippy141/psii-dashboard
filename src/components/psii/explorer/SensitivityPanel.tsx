"use client";

import { StatusTag } from "@/components/psii/StatusTag";
import { formatFixed } from "@/lib/psii/format";
import type { ExplorerCountry } from "@/lib/psii/model";
import { WEIGHT_PRESETS, weightedScore, type Weights } from "@/lib/psii/scoring";

/* Every number in this panel except the "current weighting" marker is read
   straight from the published robustness sidecar. The prototype recomputed
   leave-one-out in the browser at whatever weights were on screen, which
   produces a figure the project has never published and cannot cite. */

export type SensitivityBand = {
  min: number;
  max: number;
};

type SensitivityPanelProps = {
  country: ExplorerCountry;
  weights: Weights;
  /** Shared 0-1 sub-range across all countries, so bands stay comparable. */
  domain: [number, number];
  /** Countries whose canonical score falls inside this country's band. */
  overlapping: string[];
};

export function publishedBand(country: ExplorerCountry): SensitivityBand | null {
  const sensitivity = country.sensitivity;

  if (!sensitivity) {
    return null;
  }

  const values = [
    country.canonicalScore,
    sensitivity.equal,
    sensitivity.governanceHeavy,
    sensitivity.economicHeavy,
    sensitivity.leaveOneOutMin,
    sensitivity.leaveOneOutMax,
  ].filter((value): value is number => value !== null);

  if (values.length === 0) {
    return null;
  }

  return { min: Math.min(...values), max: Math.max(...values) };
}

export function SensitivityPanel({
  country,
  weights,
  domain,
  overlapping,
}: SensitivityPanelProps) {
  const sensitivity = country.sensitivity;
  const band = publishedBand(country);

  if (!sensitivity || !band) {
    return (
      <div>
        <span className="eyebrow">Sensitivity</span>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-2">
          No robustness record was published for {country.name} in the current
          sidecar file.
        </p>
      </div>
    );
  }

  const span = band.max - band.min;
  const stable = span < 0.06;
  const current = weightedScore(country.dimensions, weights);

  const position = (value: number) =>
    ((value - domain[0]) / (domain[1] - domain[0] || 1)) * 100;

  const presetValues = WEIGHT_PRESETS.map((preset) => ({
    key: preset.key,
    label: preset.label,
    value:
      preset.publishedField === "canonical_score"
        ? country.canonicalScore
        : preset.publishedField === "equal_weight_score"
          ? sensitivity.equal
          : preset.publishedField === "governance_heavy_score"
            ? sensitivity.governanceHeavy
            : sensitivity.economicHeavy,
  }));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow">Sensitivity</span>
        <StatusTag
          status={stable ? "confirmed" : "projected"}
          title="Spread across the four published weightings and the leave-one-indicator-out range."
        >
          {stable ? "stable" : "weight-sensitive"} · span {formatFixed(span, 2)}
        </StatusTag>
      </div>

      {/* Interval plot, not a bar: it encodes position, so a zoomed axis is
          legitimate. Endpoints are labelled so the zoom is never hidden. */}
      <div className="relative mt-3 h-7">
        {/* Full-width baseline: the band is drawn on the whole set's range, so
            the reader can see how narrow this country's uncertainty is
            relative to the spread across all 16. */}
        <div className="absolute inset-x-0 top-[14px] h-px bg-rule" />
        <div
          className="absolute top-[13px] h-[3px] bg-rule-2"
          style={{
            left: `${position(sensitivity.leaveOneOutMin ?? band.min)}%`,
            width: `${
              position(sensitivity.leaveOneOutMax ?? band.max) -
              position(sensitivity.leaveOneOutMin ?? band.min)
            }%`,
          }}
        />
        {presetValues.map(
          (preset) =>
            preset.value !== null && (
              <div
                key={preset.key}
                title={`${preset.label} ${formatFixed(preset.value)}`}
                className="absolute top-[10px] h-[9px] w-[2px] bg-ink-3"
                style={{ left: `${position(preset.value)}%` }}
              />
            ),
        )}
        <div
          className="absolute top-[6px] h-[17px] w-[3px] -translate-x-1/2 bg-mark"
          style={{ left: `${position(current)}%` }}
          title={`Current weighting ${formatFixed(current)}`}
        />
      </div>
      <div className="mono flex justify-between text-[9.5px] text-ink-3">
        <span>{formatFixed(domain[0], 2)}</span>
        <span>{formatFixed(domain[1], 2)}</span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
        {presetValues.map((preset) => (
          <div key={preset.key} className="flex justify-between gap-2">
            <dt className="text-[10.5px] text-ink-2">{preset.label}</dt>
            <dd className="mono text-[10.5px] font-medium text-ink">
              {formatFixed(preset.value)}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[10px] leading-relaxed text-ink-3">
        Heavy mark is the weighting on screen. Ticks are the four published
        weightings. The thin line is the published leave-one-indicator-out range
        at canonical weights ({formatFixed(sensitivity.leaveOneOutMin)} to{" "}
        {formatFixed(sensitivity.leaveOneOutMax)}).
      </p>

      {overlapping.length > 0 && (
        <p className="mt-2 border-l-2 border-conf-medium bg-conf-medium/8 py-1.5 pl-2.5 pr-2 text-[10.5px] leading-relaxed text-ink-2">
          <span className="font-semibold">Read the rank loosely.</span>{" "}
          {overlapping.length}{" "}
          {overlapping.length === 1 ? "country sits" : "countries sit"} inside
          this score band:{" "}
          <span className="mono">{overlapping.join(", ")}</span>. Their ordering
          against {country.name} is not resolved by this release.
        </p>
      )}
    </div>
  );
}
