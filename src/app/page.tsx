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
    <div className="bg-stone-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-6 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-teal-700">
              Private Sector Influence Index
            </p>
            <h1 className="mt-5 max-w-4xl text-4xl font-semibold text-slate-950 sm:text-5xl">
              A high-trust research dashboard for structural resilience to undue private-sector influence.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-700">
              PSII Core v2 compares structural conditions across countries. It is an annual screening tool for policy and research, not a record of actual influence events.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/explorer"
                className="inline-flex rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Open explorer
              </Link>
              <Link
                href="/methodology"
                className="inline-flex rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
              >
                Read methodology
              </Link>
            </div>
          </div>
          <div className="grid gap-4 self-start">
            <ScoreDirectionNote />
            <NotCausalProof />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-6 lg:px-8">
        <section className="border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-950">
            Research origin
          </h2>
          <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-700">
            PSII originated in the creator&apos;s SAIS capstone and Philippines/South China Sea field research. The public dashboard translates that research question into a cautious annual structure: what conditions make policy environments more resilient, or more susceptible, to undue private-sector influence?
          </p>
        </section>
        <VersionSeparationNotice />
        <CaveatCallout />
        <ReleaseMetadataPanel releaseContext={releaseContext} />
        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Explorer-first",
              body: "The first shell leads with a ranked comparison table, country cards, dimension drilldowns, and completeness status.",
            },
            {
              title: "No choropleth-first view",
              body: "A map is intentionally deferred until coverage is broad enough to avoid a misleading visual summary.",
            },
            {
              title: "Sample-only release",
              body: "The current JSON release is for pipeline testing. It is not a canonical public score release.",
            },
          ].map((item) => (
            <article key={item.title} className="border border-slate-200 bg-white p-5">
              <h2 className="text-base font-semibold text-slate-950">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">{item.body}</p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
