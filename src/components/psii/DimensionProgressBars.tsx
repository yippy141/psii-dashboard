import { formatFixed } from "@/lib/psii/format";
import { dimensionLabels } from "@/lib/psii/format";
import type { DimensionKey, DimensionScores } from "@/lib/psii/types";

type DimensionProgressBarsProps = {
  dimensions: DimensionScores;
};

const dimensionOrder = [
  "governance",
  "economic",
  "information",
] as DimensionKey[];

export function DimensionProgressBars({
  dimensions,
}: DimensionProgressBarsProps) {
  return (
    <div className="grid gap-4">
      {dimensionOrder.map((dimension) => {
        const value = dimensions[dimension];
        const width = value === null ? 0 : Math.max(0, Math.min(value, 1)) * 100;

        return (
          <div key={dimension}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13px] font-medium text-ink">
                {dimensionLabels[dimension]}
              </span>
              <span className="mono text-[13px] font-semibold text-ink">
                {formatFixed(value)}
              </span>
            </div>
            <div className="mt-2 h-2.5 border border-rule bg-paper-3">
              <div className="h-full bg-oxblood" style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
      <p className="text-[10.5px] leading-relaxed text-ink-3">
        Bars run from 0 to 1. The axis is not truncated, so the visual gaps are
        the real gaps.
      </p>
    </div>
  );
}
