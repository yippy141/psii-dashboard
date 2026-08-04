"use client";

import { formatFixed } from "@/lib/psii/format";
import type { DimensionMeta, ExplorerCountry, IndicatorMeta } from "@/lib/psii/model";
import { normalizeWeights, type Weights } from "@/lib/psii/scoring";

/* A radar chart was the obvious port from the prototype, but with three axes a
   radar is a triangle whose apparent area is dominated by the arbitrary axis
   order, and area grows with the square of the value. Three bars on a shared
   zero-anchored 0-1 track let a reader compare the numbers they actually are. */

type DimensionBarsProps = {
  country: ExplorerCountry;
  dimensions: DimensionMeta[];
  indicators: IndicatorMeta[];
  weights: Weights;
  showIndicators: boolean;
};

export function DimensionBars({
  country,
  dimensions,
  indicators,
  weights,
  showIndicators,
}: DimensionBarsProps) {
  const normalized = normalizeWeights(weights);

  return (
    <div className="grid gap-4">
      {dimensions.map((dimension) => {
        const value = country.dimensions[dimension.key];
        const weight = normalized[dimension.key];
        const contribution = value * weight;
        const members = indicators.filter(
          (indicator) => indicator.dimension === dimension.key,
        );

        return (
          <div key={dimension.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[12px] font-medium text-ink">
                {dimension.short}
                <span className="mono ml-1.5 text-[10.5px] font-normal text-ink-3">
                  {Math.round(weight * 100)}% wt
                </span>
              </span>
              <span className="mono text-[12.5px] font-semibold text-ink">
                {formatFixed(value)}
              </span>
            </div>

            <div className="relative mt-1.5 h-2.5 border border-rule bg-paper-3">
              <div
                className="h-full"
                style={{
                  width: `${Math.max(0, Math.min(1, value)) * 100}%`,
                  background: "var(--mark)",
                }}
              />
              {/* Where this dimension lands in the weighted total. */}
              <div
                className="absolute -top-[2px] h-[calc(100%+4px)] w-[2px] bg-ink"
                style={{ left: `${contribution * 100}%` }}
                title={`Weighted contribution to PSII: ${formatFixed(contribution)}`}
              />
            </div>

            {showIndicators && (
              <ul className="mt-2 grid gap-1 pl-2.5">
                {members.map((indicator) => {
                  const indicatorValue = country.indicators[indicator.key];

                  return (
                    <li
                      key={indicator.key}
                      className="flex items-center gap-2"
                      title={`${indicator.short}. Source: ${indicator.provider}. ${indicator.note} Normalized ${formatFixed(indicatorValue)}.`}
                    >
                      <span className="w-[7.5rem] shrink-0 truncate text-[10px] text-ink-2">
                        {indicator.short}
                        {indicator.inverted && (
                          <span className="text-ink-3"> (inv.)</span>
                        )}
                      </span>
                      <span className="relative block h-1 flex-1 bg-paper-3">
                        <span
                          className="absolute inset-y-0 left-0 bg-mark-soft"
                          style={{
                            width: `${Math.max(0, Math.min(1, indicatorValue)) * 100}%`,
                            background: "var(--mark-soft)",
                          }}
                        />
                      </span>
                      <span className="mono w-7 text-right text-[9.5px] text-ink-3">
                        {formatFixed(indicatorValue, 2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
