"use client";

import { formatFixed } from "@/lib/psii/format";
import type { DimensionMeta, ExplorerCountry } from "@/lib/psii/model";
import { weightedScore, type Weights } from "@/lib/psii/scoring";

/* Small multiples rather than an overlaid radar. Countries never need their own
   categorical hues this way, which matters because the constitution palette
   cannot supply enough CVD-safe hues to colour three countries and three
   dimensions at once. Every bar shares one zero-anchored 0-1 track, so reading
   down a column is a valid comparison. */

type ComparePanelProps = {
  countries: ExplorerCountry[];
  dimensions: DimensionMeta[];
  weights: Weights;
  onRemove: (iso3: string) => void;
};

export function ComparePanel({
  countries,
  dimensions,
  weights,
  onRemove,
}: ComparePanelProps) {
  if (countries.length < 2) {
    return (
      <p className="text-[12.5px] leading-relaxed text-ink-2">
        Pick at least two countries from the ranked list or the plot to compare
        them.
      </p>
    );
  }

  return (
    <div className="anim-fade">
      <div className="grid gap-5">
        {countries.map((country) => {
          const score = weightedScore(country.dimensions, weights);

          return (
            <section key={country.iso3}>
              <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-1.5">
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-[15px] leading-tight text-ink">
                    {country.name}
                  </h3>
                  <span className="mono text-[9.5px] uppercase tracking-[0.12em] text-ink-3">
                    {country.iso3} · {country.region}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2.5">
                  <span className="mono text-[15px] font-medium text-ink">
                    {formatFixed(score)}
                  </span>
                  {countries.length > 2 && (
                    <button
                      type="button"
                      onClick={() => onRemove(country.iso3)}
                      aria-label={`Remove ${country.name} from the comparison`}
                      className="mono text-[10px] text-ink-3 transition-colors duration-150 hover:text-oxblood"
                    >
                      remove
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2 grid gap-2">
                {dimensions.map((dimension) => {
                  const value = country.dimensions[dimension.key];

                  return (
                    <div
                      key={dimension.key}
                      className="grid grid-cols-[5.2rem_1fr_2.3rem] items-center gap-2"
                    >
                      <span className="truncate text-[10.5px] text-ink-2">
                        {dimension.short}
                      </span>
                      <span className="relative block h-2 bg-paper-3">
                        <span
                          className="absolute inset-y-0 left-0"
                          style={{
                            width: `${Math.max(0, Math.min(1, value)) * 100}%`,
                            background: "var(--mark)",
                          }}
                        />
                      </span>
                      <span className="mono text-right text-[10.5px] text-ink">
                        {formatFixed(value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-[11.5px]">
          <caption className="sr-only">
            Dimension and overall scores for the selected countries at the
            current weighting.
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="eyebrow border-b border-rule-2 px-1 py-1.5 text-left"
              >
                Metric
              </th>
              {countries.map((country) => (
                <th
                  key={country.iso3}
                  scope="col"
                  className="mono border-b border-rule-2 px-1 py-1.5 text-right text-[10.5px] font-medium text-ink"
                >
                  {country.iso3}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dimensions.map((dimension) => (
              <tr key={dimension.key}>
                <th
                  scope="row"
                  className="border-b border-rule px-1 py-1.5 text-left font-normal text-ink-2"
                >
                  {dimension.short}
                </th>
                {countries.map((country) => (
                  <td
                    key={country.iso3}
                    className="mono border-b border-rule px-1 py-1.5 text-right text-ink"
                  >
                    {formatFixed(country.dimensions[dimension.key])}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th
                scope="row"
                className="px-1 py-2 text-left font-semibold text-ink"
              >
                PSII, current weights
              </th>
              {countries.map((country) => (
                <td
                  key={country.iso3}
                  className="mono px-1 py-2 text-right font-semibold text-ink"
                >
                  {formatFixed(weightedScore(country.dimensions, weights))}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
