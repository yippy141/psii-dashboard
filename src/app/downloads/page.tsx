import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { getReleaseContext } from "@/lib/psii/data";
import { dimensionLabels, formatPercent } from "@/lib/psii/format";
import type { DimensionKey } from "@/lib/psii/types";

export default function DownloadsPage() {
  const releaseContext = getReleaseContext();
  const { release, index, displayEntry } = releaseContext;

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-6 lg:px-8">
      <header className="max-w-4xl">
        <p className="text-sm font-semibold uppercase text-teal-700">
          Downloads and metadata
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          Private Sector Influence Index data files
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-700">
          The Sprint 0 shell reads static JSON files from the public directory. There is no backend, database, or workbook dependency.
        </p>
      </header>

      <div className="border-2 border-amber-400 bg-amber-100 p-5 text-amber-950">
        <p className="text-sm font-bold uppercase">
          Sample Data / Pipeline Test
        </p>
        <p className="mt-2 text-sm leading-6">
          The displayed release is provisional draft data while no canonical release is selected. The app resolves this file through current_display_release in the release index.
        </p>
      </div>

      <ReleaseMetadataPanel releaseContext={releaseContext} />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <NotCausalProof />
        <CaveatCallout />
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <a
          href="/data/psii-release-index.json"
          download
          className="border border-slate-200 bg-white p-5 transition hover:border-slate-400"
        >
          <h2 className="text-base font-semibold text-slate-950">
            Release index JSON
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Points the shell to release status messaging and canonical-release selection.
          </p>
          <p className="mt-4 text-sm font-semibold text-teal-700">
            public/data/psii-release-index.json
          </p>
        </a>

        <a
          href={`/data/${displayEntry.file}`}
          download
          className="border border-slate-200 bg-white p-5 transition hover:border-slate-400"
        >
          <h2 className="text-base font-semibold text-slate-950">
            Display release JSON
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Contains the currently displayed country records, dimension weights, coverage, and methodology metadata.
          </p>
          <p className="mt-4 text-sm font-semibold text-teal-700">
            public/data/{displayEntry.file}
          </p>
        </a>
      </section>

      <section className="border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-950">
          Release index status
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Canonical release
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {index.current_canonical_release ?? "None selected"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Display release
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {index.current_display_release}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Displayed release status
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {releaseContext.isSample
                ? "Provisional sample / pipeline test"
                : displayEntry.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Site status
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {index.status}
            </dd>
          </div>
        </dl>
      </section>

      <section className="border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-950">
          Data dictionary
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-slate-950">Record key</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-700">
              iso3 + year; country names are display labels only.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-slate-950">
              Score status
            </dt>
            <dd className="mt-1 text-sm leading-6 text-slate-700">
              Complete records can display scores. Incomplete records keep unavailable scores null and list missing indicators.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-slate-950">Coverage</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-700">
              {release.coverage.rows_complete} of {release.coverage.rows_total} rows complete ({formatPercent(release.coverage.coverage_ratio)}).
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-slate-950">
              Score direction
            </dt>
            <dd className="mt-1 text-sm leading-6 text-slate-700">
              Higher scores mean more resilient and less structurally susceptible.
            </dd>
          </div>
        </dl>
      </section>

      <section className="border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-950">
          Dimension weights
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          {(Object.keys(release.dimension_weights) as DimensionKey[]).map(
            (dimension) => (
              <div key={dimension} className="border border-slate-200 bg-slate-50 p-4">
                <dt className="text-sm font-semibold text-slate-950">
                  {dimensionLabels[dimension]}
                </dt>
                <dd className="mt-2 text-2xl font-semibold text-teal-700">
                  {Math.round(release.dimension_weights[dimension] * 100)}%
                </dd>
              </div>
            ),
          )}
        </dl>
      </section>
    </div>
  );
}
