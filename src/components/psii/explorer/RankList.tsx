"use client";

import { formatFixed, formatRankDelta } from "@/lib/psii/format";
import type { ExplorerCountry } from "@/lib/psii/model";
import type { RankedEntry } from "@/lib/psii/scoring";

type RankListProps = {
  entries: RankedEntry<ExplorerCountry>[];
  baselineRank: Record<string, number>;
  highlighted: string[];
  onSelect: (iso3: string) => void;
};

export function RankList({
  entries,
  baselineRank,
  highlighted,
  onSelect,
}: RankListProps) {
  return (
    <ul className="grid gap-px">
      {entries.map((entry) => {
        const { iso3, name } = entry.item;
        const active = highlighted.includes(iso3);
        const delta = (baselineRank[iso3] ?? entry.rank) - entry.rank;

        return (
          <li key={iso3}>
            <button
              type="button"
              onClick={() => onSelect(iso3)}
              aria-pressed={active}
              aria-label={`${name}, rank ${entry.rank}, score ${formatFixed(entry.score)}${
                delta === 0
                  ? ""
                  : `, ${Math.abs(delta)} ${delta > 0 ? "higher" : "lower"} than at canonical weights`
              }`}
              className={`grid w-full grid-cols-[1.4rem_2.2rem_1fr_2.7rem_1.5rem] items-center gap-2 border px-1.5 py-1 text-left transition-colors duration-150 ${
                active
                  ? "border-ink bg-paper-3"
                  : "border-transparent hover:bg-paper-2"
              }`}
            >
              <span className="mono text-[11px] text-ink-3">{entry.rank}</span>
              <span
                className={`mono text-[11px] ${active ? "font-semibold text-ink" : "text-ink-2"}`}
              >
                {iso3}
              </span>

              {/* Bars are anchored at zero on a 0-1 track. A truncated axis
                  would make small score gaps look decisive. */}
              <span className="relative block h-2 bg-paper-3">
                <span
                  className="absolute inset-y-0 left-0"
                  style={{
                    width: `${Math.max(0, Math.min(1, entry.score)) * 100}%`,
                    background: active ? "var(--mark)" : "var(--mark-mute)",
                  }}
                />
              </span>

              <span className="mono text-right text-[11px] font-medium text-ink">
                {formatFixed(entry.score)}
              </span>
              <span
                className="mono text-center text-[10px] font-medium"
                title={`${name}: rank ${entry.rank} here, rank ${baselineRank[iso3]} at canonical weights`}
                style={{
                  color:
                    delta > 0
                      ? "var(--confidence-high)"
                      : delta < 0
                        ? "var(--oxblood)"
                        : "var(--rule-2)",
                }}
              >
                {formatRankDelta(delta)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
