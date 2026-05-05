import { dimensionLabels, formatScore } from "@/lib/psii/format";
import type { DimensionKey, DimensionScores } from "@/lib/psii/types";

type DimensionProgressBarsProps = {
  dimensions: DimensionScores;
};

const dimensionOrder = ["governance", "economic", "information"] as DimensionKey[];

export function DimensionProgressBars({ dimensions }: DimensionProgressBarsProps) {
  return (
    <div className="grid gap-5">
      {dimensionOrder.map((dimension) => {
        const value = dimensions[dimension];
        const width = value === null ? 0 : Math.max(0, Math.min(value, 1)) * 100;

        return (
          <div key={dimension}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-slate-800">
                {dimensionLabels[dimension]}
              </span>
              <span className="text-sm font-semibold text-slate-950">
                {formatScore(value)}
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-sm bg-slate-200">
              <div
                className="h-full rounded-sm bg-teal-700"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
