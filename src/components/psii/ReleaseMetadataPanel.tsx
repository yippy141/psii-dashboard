import { formatDate, formatPercent } from "@/lib/psii/format";
import type { ReleaseContext } from "@/lib/psii/types";

type ReleaseMetadataPanelProps = {
  releaseContext: ReleaseContext;
};

export function ReleaseMetadataPanel({ releaseContext }: ReleaseMetadataPanelProps) {
  const { release, index } = releaseContext;
  const items = [
    ["Canonical release", index.current_canonical_release ?? "None selected"],
    ["Display release", index.current_display_release],
    ["Displayed data", release.release_tag],
    [
      "Displayed status",
      releaseContext.isSample
        ? "Provisional sample / pipeline test"
        : releaseContext.displayEntry.status,
    ],
    ["Reference year", release.reference_year?.toString() ?? "Not set"],
    ["Methodology", release.methodology_version],
    ["Generated", formatDate(release.generated_at_utc)],
    ["Coverage", formatPercent(release.coverage.coverage_ratio)],
  ];

  return (
    <section className="border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-950">Release metadata</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
