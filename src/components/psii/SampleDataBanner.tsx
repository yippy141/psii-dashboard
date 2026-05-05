import type { ReleaseContext } from "@/lib/psii/types";

type SampleDataBannerProps = {
  releaseContext: ReleaseContext;
};

export function SampleDataBanner({ releaseContext }: SampleDataBannerProps) {
  const label = releaseContext.isSample
    ? "Sample Data / Pipeline Test"
    : "Canonical Release Data";

  return (
    <section
      aria-label={label}
      className="border-b border-amber-300 bg-amber-100 text-amber-950"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase">{label}</p>
          <p className="mt-1 max-w-4xl text-sm leading-6">
            {releaseContext.index.current_canonical_release === null
              ? "No canonical PSII Core v2 release is currently selected. The dashboard is showing provisional sample data strictly for pipeline and interface testing."
              : releaseContext.index.message}
          </p>
        </div>
        <div className="rounded-md border border-amber-400 bg-white/60 px-3 py-2 text-sm font-semibold">
          Displayed data: {releaseContext.release.release_tag}
        </div>
      </div>
    </section>
  );
}
