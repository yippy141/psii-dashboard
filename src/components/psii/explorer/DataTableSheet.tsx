"use client";

import { formatFixed, formatRankDelta } from "@/lib/psii/format";
import { RANK_CAUTION } from "@/lib/psii/methodology";
import type { DimensionMeta, ExplorerCountry, ExplorerModel } from "@/lib/psii/model";
import type { RankedEntry } from "@/lib/psii/scoring";
import { Sheet } from "./Sheet";

type DataTableSheetProps = {
  open: boolean;
  onClose: () => void;
  ranked: RankedEntry<ExplorerCountry>[];
  baselineRank: Record<string, number>;
  dimensions: DimensionMeta[];
  release: ExplorerModel["release"];
  isCanonicalWeighting: boolean;
  onSelect: (iso3: string) => void;
};

export function DataTableSheet({
  open,
  onClose,
  ranked,
  baselineRank,
  dimensions,
  release,
  isCanonicalWeighting,
  onSelect,
}: DataTableSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="bottom"
      eyebrow={`Full data table · reference year ${release.referenceYear ?? "not set"}`}
      title="Every record in the displayed release"
    >
      <div className="px-5 py-4">
        {!isCanonicalWeighting && (
          <p className="mb-3 border-l-2 border-oxblood bg-oxblood/6 py-2 pl-3 pr-3 text-[11.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-oxblood">
              Non-canonical weighting.
            </span>{" "}
            The PSII column below is recomputed from published dimension scores
            at the weights currently set in the explorer. It is a sensitivity
            test, not the published score.
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]">
            <caption className="sr-only">
              PSII Core v2 records for release {release.tag}, ordered by score at
              the current weighting.
            </caption>
            <thead>
              <tr>
                {[
                  "#",
                  "Country",
                  "ISO3",
                  "Region",
                  "PSII",
                  "Δ rank",
                  ...dimensions.map((dimension) => dimension.short),
                ].map((heading, index) => (
                  <th
                    key={heading}
                    scope="col"
                    className={`eyebrow whitespace-nowrap border-b border-rule-2 bg-paper px-2.5 py-2 ${
                      index >= 4 ? "text-right" : "text-left"
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranked.map((entry) => {
                const country = entry.item;
                const delta =
                  (baselineRank[country.iso3] ?? entry.rank) - entry.rank;

                return (
                  <tr
                    key={country.iso3}
                    onClick={() => onSelect(country.iso3)}
                    className="cursor-pointer transition-colors duration-150 hover:bg-paper-2"
                  >
                    <td className="mono border-b border-rule px-2.5 py-2 text-ink-3">
                      {entry.rank}
                    </td>
                    <th
                      scope="row"
                      className="whitespace-nowrap border-b border-rule px-2.5 py-2 text-left font-medium text-ink"
                    >
                      {country.name}
                    </th>
                    <td className="mono border-b border-rule px-2.5 py-2 text-ink-2">
                      {country.iso3}
                    </td>
                    <td className="whitespace-nowrap border-b border-rule px-2.5 py-2 text-ink-2">
                      {country.region}
                    </td>
                    <td className="mono border-b border-rule px-2.5 py-2 text-right font-semibold text-ink">
                      {formatFixed(entry.score)}
                    </td>
                    <td
                      className="mono border-b border-rule px-2.5 py-2 text-right"
                      style={{
                        color:
                          delta > 0
                            ? "var(--confidence-high)"
                            : delta < 0
                              ? "var(--oxblood)"
                              : "var(--ink-3)",
                      }}
                    >
                      {formatRankDelta(delta)}
                    </td>
                    {dimensions.map((dimension) => (
                      <td
                        key={dimension.key}
                        className="mono border-b border-rule px-2.5 py-2 text-right text-ink-2"
                      >
                        {formatFixed(country.dimensions[dimension.key])}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[10.5px] leading-relaxed text-ink-3">
          {RANK_CAUTION} Coverage: {release.coverage.rows_complete} of{" "}
          {release.coverage.rows_total} country-years complete.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href="/data/psii-core-v2-release-2026-1-2024-draft.csv"
            download
            className="mono border border-rule-2 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            Download CSV
          </a>
          <a
            href="/data/psii-core-v2-release-2026-1-2024-draft.json"
            download
            className="mono border border-rule-2 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            Download JSON
          </a>
          <a
            href="/data/psii-core-v2-release-2026-1-2024-robustness.json"
            download
            className="mono border border-rule-2 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            Download robustness sidecar
          </a>
        </div>
      </div>
    </Sheet>
  );
}
