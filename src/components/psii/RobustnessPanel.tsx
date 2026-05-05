import { formatScore } from "@/lib/psii/format";
import type { PsiiRobustnessRecord } from "@/lib/psii/types";

type RobustnessSectionProps = {
  robustnessRecord: PsiiRobustnessRecord | undefined;
};

const alternativeScores = [
  {
    key: "equal_weight_score",
    label: "Equal Weight",
    note: "Governance, economic, and information weighted equally.",
  },
  {
    key: "governance_heavy_score",
    label: "Governance Heavy",
    note: "Governance 70%, economic 15%, information 15%.",
  },
  {
    key: "economic_heavy_score",
    label: "Economic Heavy",
    note: "Governance 25%, economic 60%, information 15%.",
  },
] as const;

function pct(value: number | null): string {
  if (value === null) {
    return "0%";
  }

  return `${Math.max(0, Math.min(value, 1)) * 100}%`;
}

export function RobustnessSection({ robustnessRecord }: RobustnessSectionProps) {
  if (!robustnessRecord) {
    return (
      <section className="border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-slate-950">
            Robustness / Sensitivity
          </h2>
          <span className="rounded-sm bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-600">
            Not available
          </span>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          Robustness data is not available for this country in the current sidecar file.
        </p>
      </section>
    );
  }

  const varianceWidth =
    robustnessRecord.leave_one_out_min === null ||
      robustnessRecord.leave_one_out_max === null
      ? "0%"
      : `${Math.max(
        0,
        robustnessRecord.leave_one_out_max - robustnessRecord.leave_one_out_min,
      ) * 100}%`;

  return (
    <section className="border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-teal-700">
            Sensitivity checks
          </p>
          <h2 className="mt-1 text-base font-semibold text-slate-950">
            Robustness
          </h2>
        </div>
        <p className="text-sm text-slate-600">
          Reference year {robustnessRecord.year}
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {alternativeScores.map((score) => {
          const value = robustnessRecord[score.key];

          return (
            <div key={score.key} className="border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">{score.label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">
                {formatScore(value)}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-600">{score.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border border-slate-200 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-semibold text-slate-950">
            Leave-one-out score range
          </h3>
          <p className="text-sm text-slate-600">
            Min {formatScore(robustnessRecord.leave_one_out_min)} / Max{" "}
            {formatScore(robustnessRecord.leave_one_out_max)}
          </p>
        </div>
        <div className="mt-4">
          <div className="relative h-4 rounded-sm bg-slate-200">
            <div
              className="absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-teal-700"
              style={{
                left: pct(robustnessRecord.leave_one_out_min),
                width: varianceWidth,
              }}
            />
            <div
              className="absolute top-0 h-4 w-1 rounded-sm bg-slate-950"
              style={{ left: pct(robustnessRecord.canonical_score) }}
              title="Canonical score"
            />
          </div>
          <div className="mt-2 flex justify-between text-xs font-medium text-slate-500">
            <span>0</span>
            <span>Canonical {formatScore(robustnessRecord.canonical_score)}</span>
            <span>1</span>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-600">
          This range shows how far the canonical-weight score moves when any one core indicator is removed.
        </p>
      </div>
    </section>
  );
}
