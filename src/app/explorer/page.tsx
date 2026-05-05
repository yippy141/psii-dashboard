import Link from "next/link";
import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { CompletenessBadge } from "@/components/psii/CompletenessBadge";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import { getReleaseContext, getSortedRecords } from "@/lib/psii/data";
import { dimensionLabels, formatIndicatorName, formatScore } from "@/lib/psii/format";
import type { DimensionKey } from "@/lib/psii/types";

const dimensions = ["governance", "economic", "information"] as DimensionKey[];

export default function ExplorerPage() {
  const releaseContext = getReleaseContext();
  const records = getSortedRecords();

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-6 lg:px-8">
      <header className="max-w-4xl">
        <p className="text-sm font-semibold uppercase text-teal-700">
          Release-aware explorer
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          PSII Core v2 comparison table
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-700">
          This table reads the active release index and displays the local sample release. It never imputes missing values and does not treat sample data as canonical.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <ScoreDirectionNote />
        <NotCausalProof />
      </div>

      <CaveatCallout />

      <div className="border-2 border-amber-400 bg-amber-100 p-5 text-amber-950">
        <p className="text-sm font-bold uppercase">
          Sample Data / Pipeline Test
        </p>
        <p className="mt-2 text-sm leading-6">
          Scores shown below come from the sample development release. They are displayed only to test the dashboard shell and must not be cited as canonical PSII scores.
        </p>
      </div>

      <ReleaseMetadataPanel releaseContext={releaseContext} />

      <section className="overflow-hidden border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-950">Country records</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-5 py-3">Country</th>
                <th className="px-5 py-3">Year</th>
                <th className="px-5 py-3">Overall</th>
                {dimensions.map((dimension) => (
                  <th key={dimension} className="px-5 py-3">
                    {dimension}
                  </th>
                ))}
                <th className="px-5 py-3">Completeness</th>
                <th className="px-5 py-3">Missing indicators</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {records.map((record) => (
                <tr key={`${record.iso3}-${record.year}`}>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-950">
                    <Link
                      href={`/country/${record.iso3.toLowerCase()}`}
                      className="underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
                    >
                      {record.country_name}
                    </Link>
                    <span className="ml-2 text-xs font-semibold text-slate-500">
                      {record.iso3}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {record.year}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-950">
                    {formatScore(record.overall_score)}
                  </td>
                  {dimensions.map((dimension) => (
                    <td key={dimension} className="whitespace-nowrap px-5 py-4 text-slate-700">
                      <span className="sr-only">{dimensionLabels[dimension]} </span>
                      {formatScore(record.dimensions[dimension])}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-5 py-4">
                    <CompletenessBadge status={record.score_status} />
                  </td>
                  <td className="min-w-56 px-5 py-4 text-slate-700">
                    {record.missing_indicators.length > 0
                      ? record.missing_indicators.map(formatIndicatorName).join(", ")
                      : "None"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
