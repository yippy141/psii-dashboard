import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { getReleaseContext } from "@/lib/psii/data";
import { dimensionLabels, formatPercent } from "@/lib/psii/format";
import type { DimensionKey } from "@/lib/psii/types";

export const metadata = {
  title: "Downloads · Private Sector Influence Index",
  description:
    "Release index, display release, robustness sidecar, and the data dictionary for PSII Core v2.",
};

const files = [
  {
    href: "/data/psii-release-index.json",
    title: "Release index",
    path: "public/data/psii-release-index.json",
    body: "Points the site at the release to display and records whether a canonical release exists.",
  },
  {
    href: "/data/psii-core-v2-release-2026-1-2024-draft.json",
    title: "Display release, JSON",
    path: "public/data/psii-core-v2-release-2026-1-2024-draft.json",
    body: "Country records, dimension weights, coverage, and release metadata for the displayed release.",
  },
  {
    href: "/data/psii-core-v2-release-2026-1-2024-draft.csv",
    title: "Display release, CSV",
    path: "public/data/psii-core-v2-release-2026-1-2024-draft.csv",
    body: "The same records as a flat table, for spreadsheet and R or Python use.",
  },
  {
    href: "/data/psii-core-v2-release-2026-1-2024-robustness.json",
    title: "Robustness sidecar",
    path: "public/data/psii-core-v2-release-2026-1-2024-robustness.json",
    body: "Alternative weightings and leave-one-indicator-out ranges. Every sensitivity figure shown on the site is read from this file.",
  },
];

export default function DownloadsPage() {
  const releaseContext = getReleaseContext();
  const { release, index, displayEntry } = releaseContext;

  return (
    <div className="mx-auto grid max-w-[75rem] gap-6 px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <p className="eyebrow" style={{ color: "var(--oxblood)" }}>
          Downloads and metadata
        </p>
        <h1 className="mt-3 font-serif text-[2.1rem] leading-[1.15] text-ink">
          Data files
        </h1>
        <p className="mt-4 font-serif text-[1.05rem] leading-[1.65] text-ink-2">
          The site reads static files from the public directory. There is no
          backend, database, or workbook dependency, so every number on screen
          traces to a file you can download here.
        </p>
      </header>

      <ReleaseMetadataPanel releaseContext={releaseContext} />

      <div className="grid gap-4 lg:grid-cols-2">
        <NotCausalProof />
        <CaveatCallout />
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {files.map((file) => (
          <a
            key={file.href}
            href={file.href}
            download
            className="border border-rule bg-paper-2 p-5 transition-colors duration-150 hover:border-ink"
          >
            <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
              {file.title}
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">
              {file.body}
            </p>
            <p className="mono mt-3 text-[10.5px] text-oxblood">{file.path}</p>
          </a>
        ))}
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Release index status
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-4">
          {[
            [
              "Canonical release",
              index.current_canonical_release ?? "None selected",
            ],
            ["Display release", index.current_display_release],
            [
              "Displayed status",
              releaseContext.isSample
                ? "Provisional sample / pipeline test"
                : displayEntry.status,
            ],
            ["Site status", index.status],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="eyebrow">{label}</dt>
              <dd className="mono mt-1 text-[12.5px] text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Data dictionary
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          {[
            [
              "Record key",
              "iso3 plus year. Country names are display labels only.",
            ],
            [
              "Score status",
              "Complete records can display scores. Incomplete records keep null scores and list their missing indicators.",
            ],
            [
              "Coverage",
              `${release.coverage.rows_complete} of ${release.coverage.rows_total} rows complete (${formatPercent(release.coverage.coverage_ratio)}).`,
            ],
            [
              "Score direction",
              "Higher means more resilient and less structurally susceptible.",
            ],
          ].map(([term, definition]) => (
            <div key={term}>
              <dt className="text-[12.5px] font-semibold text-ink">{term}</dt>
              <dd className="mt-1 text-[12.5px] leading-relaxed text-ink-2">
                {definition}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Dimension weights
        </h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          {(Object.keys(release.dimension_weights) as DimensionKey[]).map(
            (dimension) => (
              <div key={dimension} className="border border-rule bg-paper p-4">
                <dt className="text-[12.5px] font-medium text-ink">
                  {dimensionLabels[dimension]}
                </dt>
                <dd className="mono mt-1.5 text-[1.4rem] font-medium text-ink">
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
