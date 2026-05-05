import Link from "next/link";
import { notFound } from "next/navigation";
import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { CompletenessBadge } from "@/components/psii/CompletenessBadge";
import { DimensionProgressBars } from "@/components/psii/DimensionProgressBars";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { RobustnessSection } from "@/components/psii/RobustnessSection";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import {
  getCountryParams,
  getCountryRecord,
  getCountryRobustnessRecord,
  getReleaseContext,
} from "@/lib/psii/data";
import {
  dimensionLabels,
  formatIndicatorName,
  formatScore,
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
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-6 lg:px-8">
      <Link
        href="/explorer"
        className="text-sm font-semibold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-slate-950 hover:decoration-slate-950"
      >
        Back to explorer
      </Link>

      <header className="border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-teal-700">
              Country card
            </p>
            <h1 className="mt-3 text-4xl font-semibold text-slate-950">
              {record.country_name}
            </h1>
            <p className="mt-2 text-sm font-semibold uppercase text-slate-500">
              {record.iso3} / Reference year {record.year}
            </p>
          </div>
          <div className="min-w-48 border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Overall score
            </p>
            <p className="mt-2 text-4xl font-semibold text-slate-950">
              {formatScore(record.overall_score)}
            </p>
            <div className="mt-3">
              <CompletenessBadge status={record.score_status} />
            </div>
          </div>
        </div>
      </header>

      <div className="border-2 border-amber-400 bg-amber-100 p-5 text-amber-950">
        <p className="text-sm font-bold uppercase">
          Sample Data / Pipeline Test
        </p>
        <p className="mt-2 text-sm leading-6">
          This country card uses provisional sample release data for interface testing. Do not cite this score as a canonical PSII result.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <ScoreDirectionNote />
        <NotCausalProof />
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">
            Dimension breakdown
          </h2>
          <div className="mt-5">
            {hasCompleteDimensions ? (
              <DimensionProgressBars dimensions={record.dimensions} />
            ) : (
              <p className="text-sm leading-6 text-slate-700">
                Dimension scores are unavailable because this country-year is incomplete.
              </p>
            )}
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">
            Score details
          </h2>
          <dl className="mt-4 grid gap-4">
            {dimensions.map((dimension) => (
              <div
                key={dimension}
                className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3"
              >
                <dt className="text-sm text-slate-700">
                  {dimensionLabels[dimension]}
                </dt>
                <dd className="text-sm font-semibold text-slate-950">
                  {formatScore(record.dimensions[dimension])}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5">
            <h3 className="text-sm font-semibold text-slate-950">
              Missing indicators
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {record.missing_indicators.length > 0
                ? record.missing_indicators.map(formatIndicatorName).join(", ")
                : "None reported in this sample record."}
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
