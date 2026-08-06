import { formatFixed } from "@/lib/psii/format";
import type { PsiiRobustnessRecord } from "@/lib/psii/types";

type RobustnessSectionProps = {
  robustnessRecord: PsiiRobustnessRecord | undefined;
};

const alternativeScores = [
  {
    key: "equal_weight_score",
    label: "Equal weight",
    note: "Governance, economic, and information weighted equally.",
  },
  {
    key: "governance_heavy_score",
    label: "Governance heavy",
    note: "Governance 70%, economic 15%, information 15%.",
  },
  {
    key: "economic_heavy_score",
    label: "Economic heavy",
    note: "Governance 25%, economic 60%, information 15%.",
  },
] as const;

export function RobustnessSection({
  robustnessRecord,
}: RobustnessSectionProps) {
  if (!robustnessRecord) {
    return (
      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Robustness and sensitivity
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
          Robustness data is not available for this country in the current
          sidecar file.
        </p>
      </section>
    );
  }

  const values = [
    robustnessRecord.canonical_score,
    robustnessRecord.equal_weight_score,
    robustnessRecord.governance_heavy_score,
    robustnessRecord.economic_heavy_score,
    robustnessRecord.leave_one_out_min,
    robustnessRecord.leave_one_out_max,
  ].filter((value): value is number => value !== null);

  const bandMin = values.length > 0 ? Math.min(...values) : 0;
  const bandMax = values.length > 0 ? Math.max(...values) : 1;

  /* Zoomed interval axis with labelled endpoints. A 0 to 1 track would compress
     a 0.03 band into three pixels and tell the reader nothing; this encodes
     position, not length from zero, so the zoom is legitimate as long as it is
     stated. */
  const pad = (bandMax - bandMin) * 0.35 || 0.02;
  const domainMin = Math.max(0, bandMin - pad);
  const domainMax = Math.min(1, bandMax + pad);
  const position = (value: number) =>
    ((value - domainMin) / (domainMax - domainMin || 1)) * 100;

  return (
    <section className="border border-rule bg-paper-2 p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <div className="eyebrow">Sensitivity checks</div>
          <h2 className="mt-1 font-serif text-[1.05rem] leading-tight text-ink">
            Robustness
          </h2>
        </div>
        <p className="mono text-[11px] text-ink-3">
          Reference year {robustnessRecord.year}
        </p>
      </div>

      <dl className="mt-4 grid gap-3 md:grid-cols-3">
        {alternativeScores.map((score) => (
          <div key={score.key} className="border border-rule bg-paper p-4">
            <dt className="text-[12.5px] font-medium text-ink">
              {score.label}
            </dt>
            <dd className="mono mt-1.5 text-[1.4rem] font-medium text-ink">
              {formatFixed(robustnessRecord[score.key])}
            </dd>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-3">
              {score.note}
            </p>
          </div>
        ))}
      </dl>

      <div className="mt-5 border border-rule bg-paper p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="text-[12.5px] font-medium text-ink">
            Published score band
          </h3>
          <p className="mono text-[11px] text-ink-3">
            {formatFixed(bandMin)} to {formatFixed(bandMax)}
          </p>
        </div>

        <div className="relative mt-4 h-6">
          <div className="absolute inset-x-0 top-[11px] h-px bg-rule-2" />
          <div
            className="absolute top-[9px] h-[5px] bg-rule-2"
            style={{
              left: `${position(robustnessRecord.leave_one_out_min ?? bandMin)}%`,
              width: `${
                position(robustnessRecord.leave_one_out_max ?? bandMax) -
                position(robustnessRecord.leave_one_out_min ?? bandMin)
              }%`,
            }}
          />
          {alternativeScores.map(
            (score) =>
              robustnessRecord[score.key] !== null && (
                <div
                  key={score.key}
                  title={`${score.label} ${formatFixed(robustnessRecord[score.key])}`}
                  className="absolute top-[6px] h-[11px] w-[2px] bg-ink-3"
                  style={{
                    left: `${position(robustnessRecord[score.key] as number)}%`,
                  }}
                />
              ),
          )}
          {robustnessRecord.canonical_score !== null && (
            <div
              className="absolute top-[2px] h-[19px] w-[3px] -translate-x-1/2 bg-oxblood"
              style={{
                left: `${position(robustnessRecord.canonical_score)}%`,
              }}
              title={`Canonical ${formatFixed(robustnessRecord.canonical_score)}`}
            />
          )}
        </div>
        <div className="mono flex justify-between text-[10px] text-ink-3">
          <span>{formatFixed(domainMin, 2)}</span>
          <span>
            canonical {formatFixed(robustnessRecord.canonical_score)}
          </span>
          <span>{formatFixed(domainMax, 2)}</span>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-3">
          The oxblood mark is the canonical score. Grey ticks are the three
          alternative weightings. The bar is the leave-one-indicator-out range.
          This axis is zoomed to the band, so read the endpoint labels rather
          than the bar length.
        </p>
      </div>
    </section>
  );
}
