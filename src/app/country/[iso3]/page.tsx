import Link from "next/link";
import { notFound } from "next/navigation";
import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { CompletenessBadge } from "@/components/psii/CompletenessBadge";
import { DimensionProgressBars } from "@/components/psii/DimensionProgressBars";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { RobustnessSection } from "@/components/psii/RobustnessPanel";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import {
  getCountryParams,
  getCountryRecord,
  getCountryRobustnessRecord,
  getReleaseContext,
} from "@/lib/psii/data";
import {
  dimensionLabels,
  formatFixed,
  formatIndicatorName,
} from "@/lib/psii/format";
import type { DimensionKey } from "@/lib/psii/types";

type CountryPageProps = {
  params: Promise<{ iso3: string }>;
};

const dimensions = ["governance", "economic", "information"] as DimensionKey[];

export function generateStaticParams() {
  return getCountryParams();
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { iso3 } = await params;
  const record = getCountryRecord(iso3);
  const robustnessRecord = getCountryRobustnessRecord(iso3);
  const releaseContext = getReleaseContext();

  if (!record) {
    notFound();
  }

  const hasCompleteDimensions = dimensions.every(
    (dimension) => record.dimensions[dimension] !== null,
  );

  return (
    <div className="mx-auto grid max-w-[75rem] gap-6 px-4 py-10 sm:px-6">
      <Link
        href="/explorer"
        className="mono text-[10.5px] uppercase tracking-[0.1em] text-ink-3 underline decoration-rule-2 underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink"
      >
        Back to the explorer
      </Link>

      <header className="border border-rule bg-paper-2 p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="eyebrow" style={{ color: "var(--oxblood)" }}>
              Country card
            </p>
            <h1 className="mt-2 font-serif text-[2.4rem] leading-[1.12] text-ink">
              {record.country_name}
            </h1>
            <p className="mono mt-1.5 text-[11px] uppercase tracking-[0.12em] text-ink-3">
              {record.iso3} · reference year {record.year}
            </p>
          </div>
          <div className="min-w-[12rem] border border-rule bg-paper p-4">
            <p className="eyebrow">Overall score</p>
            <p className="mono mt-1.5 text-[2.4rem] font-medium leading-none text-ink">
              {formatFixed(record.overall_score)}
            </p>
            <div className="mt-3">
              <CompletenessBadge status={record.score_status} />
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <ScoreDirectionNote />
        <NotCausalProof />
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-rule bg-paper-2 p-5">
          <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
            Dimension breakdown
          </h2>
          <div className="mt-4">
            {hasCompleteDimensions ? (
              <DimensionProgressBars dimensions={record.dimensions} />
            ) : (
              <p className="text-[13px] leading-relaxed text-ink-2">
                Dimension scores are unavailable because this country-year is
                incomplete.
              </p>
            )}
          </div>
        </div>

        <div className="border border-rule bg-paper-2 p-5">
          <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
            Score details
          </h2>
          <dl className="mt-4 grid gap-3">
            {dimensions.map((dimension) => (
              <div
                key={dimension}
                className="flex items-start justify-between gap-4 border-b border-rule pb-2.5"
              >
                <dt className="text-[12.5px] leading-relaxed text-ink-2">
                  {dimensionLabels[dimension]}
                </dt>
                <dd className="mono shrink-0 text-[12.5px] font-medium text-ink">
                  {formatFixed(record.dimensions[dimension])}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4">
            <h3 className="text-[12.5px] font-semibold text-ink">
              Missing indicators
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">
              {record.missing_indicators.length > 0
                ? record.missing_indicators.map(formatIndicatorName).join(", ")
                : "None. Every required indicator is present for this country-year."}
            </p>
          </div>
        </div>
      </section>

      <RobustnessSection robustnessRecord={robustnessRecord} />
      <CaveatCallout />
      <ReleaseMetadataPanel releaseContext={releaseContext} />
    </div>
  );
}
