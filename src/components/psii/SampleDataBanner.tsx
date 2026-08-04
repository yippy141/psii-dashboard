import type { ReleaseContext } from "@/lib/psii/types";
import { StatusTag } from "./StatusTag";

type SampleDataBannerProps = {
  releaseContext: ReleaseContext;
};

/* The design import shrank this to a small chip in the header. It is restored
   to a full band: not presenting provisional data as final is the single
   discipline this product is built around, and a chip is easy to crop out of a
   screenshot. The treatment is archival rather than alarm-coloured so it can
   stay visible on every page without shouting. */
export function SampleDataBanner({ releaseContext }: SampleDataBannerProps) {
  const isSample = releaseContext.isSample;
  const label = isSample
    ? "Sample data · pipeline test"
    : "Provisional draft release";

  return (
    <section
      aria-label={label}
      className="border-b border-conf-medium/45 bg-conf-medium/8"
    >
      <div className="mx-auto flex max-w-[95rem] flex-col gap-2.5 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1.5 lg:flex-row lg:items-baseline lg:gap-3">
          <StatusTag status={isSample ? "mock" : "draft"}>{label}</StatusTag>
          <p className="max-w-4xl text-[12px] leading-relaxed text-ink-2">
            {releaseContext.index.current_canonical_release === null
              ? "No canonical PSII Core v2 release is selected. Everything shown is provisional draft data and must not be cited as a published PSII score."
              : releaseContext.index.message}
          </p>
        </div>
        <div className="mono shrink-0 border border-conf-medium/45 bg-paper px-2.5 py-1.5 text-[10.5px] text-ink-2">
          Displayed: {releaseContext.release.release_tag}
        </div>
      </div>
    </section>
  );
}
