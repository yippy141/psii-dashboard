import Link from "next/link";
import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { NotCausalProof } from "@/components/psii/NotCausalProof";
import { ReleaseMetadataPanel } from "@/components/psii/ReleaseMetadataPanel";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import { VersionSeparationNotice } from "@/components/psii/VersionSeparationNotice";
import { getReleaseContext } from "@/lib/psii/data";

export default function Home() {
  const releaseContext = getReleaseContext();

  return (
    <div>
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-[75rem] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <p className="eyebrow" style={{ color: "var(--oxblood)" }}>
              Private Sector Influence Index
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-[2.6rem] leading-[1.12] text-ink sm:text-[3.1rem]">
              A structural read on how exposed a policy environment is to undue
              private-sector influence.
            </h1>
            <p className="mt-5 max-w-2xl font-serif text-[1.1rem] leading-[1.65] text-ink-2">
              PSII Core v2 compares structural conditions across countries. It is
              an annual screening tool for policy and research, not a record of
              influence events.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/explorer"
                className="mono inline-flex border border-ink bg-ink px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] text-paper transition-colors duration-150 hover:bg-oxblood hover:border-oxblood"
              >
                Open the explorer
              </Link>
              <Link
                href="/methodology"
                className="mono inline-flex border border-rule-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] text-ink transition-colors duration-150 hover:border-ink"
              >
                Read the methodology
              </Link>
            </div>
          </div>
          <div className="grid gap-3 self-start">
            <ScoreDirectionNote />
            <NotCausalProof />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[75rem] gap-6 px-4 py-10 sm:px-6">
        <section className="border border-rule bg-paper-2 p-5">
          <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
            Research origin
          </h2>
          <p className="mt-2 max-w-4xl text-[13px] leading-relaxed text-ink-2">
            PSII originated in the creator&apos;s SAIS capstone and
            Philippines/South China Sea field research. The public dashboard
            translates that research question into a cautious annual structure:
            what conditions make policy environments more resilient, or more
            susceptible, to undue private-sector influence?
          </p>
        </section>

        <VersionSeparationNotice />
        <CaveatCallout />
        <ReleaseMetadataPanel releaseContext={releaseContext} />

        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Explorer-first",
              body: "The product leads with a ranked comparison, dimension drilldowns, published sensitivity ranges, and completeness status.",
            },
            {
              title: "No choropleth-first view",
              body: "A map is deliberately deferred until coverage is broad enough that colour would not imply a finding the data cannot carry.",
            },
            {
              title: "Draft release only",
              body: "The current JSON release is provisional. No canonical release is selected, and nothing here should be cited as a published PSII score.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="border border-rule bg-paper-2 p-5"
            >
              <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
                {item.body}
              </p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
