import { formatDate, formatPercent } from "@/lib/psii/format";
import type { ReleaseContext } from "@/lib/psii/types";

type ReleaseMetadataPanelProps = {
  releaseContext: ReleaseContext;
};

export function ReleaseMetadataPanel({
  releaseContext,
}: ReleaseMetadataPanelProps) {
  const { release, index } = releaseContext;
  const items: Array<[string, string]> = [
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
    <section className="border border-rule bg-paper-2 p-5">
      <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
        Release metadata
      </h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="eyebrow">{label}</dt>
            <dd className="mono mt-1 text-[12.5px] text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
