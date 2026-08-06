"use client";

import type { DimensionMeta } from "@/lib/psii/model";
import {
  DIMENSION_ORDER,
  WEIGHT_PRESETS,
  normalizeWeights,
  type Weights,
} from "@/lib/psii/scoring";
import type { DimensionKey } from "@/lib/psii/types";

/* One hue, three monotone lightness steps. Validated as an ordinal ramp
   (monotone L, adjacent dL >= 0.06, light end 3.14:1 on paper). Three
   categorical hues are not available inside the constitution palette without
   failing CVD separation, so the segments are also labelled below. */
const RAMP: Record<DimensionKey, string> = {
  governance: "var(--ramp-1)",
  economic: "var(--ramp-2)",
  information: "var(--ramp-3)",
};

type WeightMixProps = {
  dimensions: DimensionMeta[];
  raw: Weights;
  activePreset: string;
  onChange: (weights: Weights) => void;
  onReset: () => void;
};

export function WeightMix({
  dimensions,
  raw,
  activePreset,
  onChange,
  onReset,
}: WeightMixProps) {
  const normalized = normalizeWeights(raw);
  const isCanonical = activePreset === "canonical";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow">Model weights</span>
        <span
          className="mono text-[10px] font-medium uppercase tracking-[0.12em]"
          style={{ color: isCanonical ? "var(--ink-3)" : "var(--oxblood)" }}
        >
          {activePreset === "custom"
            ? "custom"
            : WEIGHT_PRESETS.find((preset) => preset.key === activePreset)
                ?.label}
        </span>
      </div>

      <div className="mt-3 flex h-2 gap-[2px]">
        {DIMENSION_ORDER.map((key) => (
          <div
            key={key}
            style={{
              flexGrow: Math.max(normalized[key], 0.001),
              background: RAMP[key],
            }}
          />
        ))}
      </div>

      <div className="mt-4 grid gap-3.5">
        {dimensions.map((dimension) => (
          <div key={dimension.key}>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`weight-${dimension.key}`}
                className="flex items-center gap-2 text-[12px] font-medium text-ink"
              >
                <span
                  aria-hidden
                  className="inline-block h-2 w-2 shrink-0"
                  style={{ background: RAMP[dimension.key] }}
                />
                {dimension.short}
              </label>
              <span className="mono text-[12.5px] font-semibold text-ink">
                {Math.round(normalized[dimension.key] * 100)}%
              </span>
            </div>
            <input
              id={`weight-${dimension.key}`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={raw[dimension.key]}
              aria-label={`${dimension.label} weight`}
              aria-valuetext={`${Math.round(normalized[dimension.key] * 100)} percent`}
              onChange={(event) =>
                onChange({
                  ...raw,
                  [dimension.key]: Number(event.target.value),
                })
              }
            />
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {WEIGHT_PRESETS.map((preset) => {
          const active = activePreset === preset.key;

          return (
            <button
              key={preset.key}
              type="button"
              onClick={() =>
                onChange({
                  governance: preset.weights.governance * 100,
                  economic: preset.weights.economic * 100,
                  information: preset.weights.information * 100,
                })
              }
              aria-pressed={active}
              aria-label={`${preset.label} weighting, ${preset.sub.replace(/\//g, "to")}`}
              className={`flex flex-col items-start gap-0.5 border px-2.5 py-1.5 text-left transition-colors duration-150 ${
                active
                  ? "border-ink bg-ink text-paper"
                  : "border-rule-2 bg-paper text-ink hover:border-ink"
              }`}
            >
              <span className="text-[11.5px] font-medium leading-tight">
                {preset.label}
              </span>
              <span className="mono text-[9.5px] opacity-75">{preset.sub}</span>
            </button>
          );
        })}
      </div>

      {isCanonical ? (
        <p className="mt-3 text-[10.5px] leading-relaxed text-ink-3">
          Sliders renormalize to 100%. The canonical release uses 50 / 35 / 15.
          Any other setting is a sensitivity test, not the published score.
        </p>
      ) : (
        <div className="mt-3 border-l-2 border-oxblood bg-oxblood/6 py-1.5 pl-2.5 pr-2">
          <p className="text-[10.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-oxblood">
              Not the published score.
            </span>{" "}
            You are viewing a sensitivity test at a non-canonical weighting.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mono mt-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-oxblood underline decoration-oxblood/40 underline-offset-2 hover:decoration-oxblood"
          >
            Reset to canonical
          </button>
        </div>
      )}
    </div>
  );
}
