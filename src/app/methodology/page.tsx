import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import { VersionSeparationNotice } from "@/components/psii/VersionSeparationNotice";
import { getReleaseContext } from "@/lib/psii/data";
import { dimensionLabels } from "@/lib/psii/format";
import type { DimensionKey } from "@/lib/psii/types";

const dimensions = [
  {
    key: "governance",
    indicators: [
      "WGI Control of Corruption",
      "WGI Rule of Law",
      "WGI Regulatory Quality",
      "WGI Government Effectiveness",
      "WGI Voice and Accountability",
      "V-Dem Egalitarian Democracy Index",
      "V-Dem Political Corruption Index, inverted",
      "Transparency International CPI",
    ],
  },
  {
    key: "economic",
    indicators: [
      "OECD FDI Regulatory Restrictiveness Index, inverted",
      "UNCTAD export product concentration index, inverted",
      "UNCTAD export market concentration index, inverted",
      "UNCTAD import market concentration index, inverted",
    ],
  },
  {
    key: "information",
    indicators: [
      "V-Dem Freedom of Expression and Alternative Sources of Information",
      "RSF Press Freedom Index",
    ],
  },
] as Array<{ key: DimensionKey; indicators: string[] }>;

export default function MethodologyPage() {
  const { release } = getReleaseContext();

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-6 lg:px-8">
      <header className="max-w-4xl">
        <p className="text-sm font-semibold uppercase text-teal-700">
          Methodology
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          Plain-English PSII Core v2 methodology
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-700">
          PSII Core v2 is an annual, versioned, cross-national structural index. It screens for conditions associated with resilience or susceptibility to undue private-sector influence in strategic and policy environments.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <ScoreDirectionNote />
        <CaveatCallout title="What the score does not claim" />
      </div>

      <VersionSeparationNotice />

      <section className="border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-950">Score formula</h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          Each dimension is an arithmetic mean of normalized indicators. The overall Core v2 score applies theory-led weights:
        </p>
        <dl className="mt-5 grid gap-4 md:grid-cols-3">
          {(Object.keys(release.dimension_weights) as DimensionKey[]).map((dimension) => (
            <div key={dimension} className="border border-slate-200 bg-slate-50 p-4">
              <dt className="text-sm font-semibold text-slate-950">
                {dimensionLabels[dimension]}
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-teal-700">
                {Math.round(release.dimension_weights[dimension] * 100)}%
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {dimensions.map((dimension) => (
          <article key={dimension.key} className="border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-950">
              {dimensionLabels[dimension.key]}
            </h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              {dimension.indicators.map((indicator) => (
                <li key={indicator} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  {indicator}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-950">
          Release discipline
        </h2>
        <div className="mt-4 grid gap-4 text-sm leading-6 text-slate-700 md:grid-cols-2">
          <p>
            A canonical annual release requires all core indicators for the same reference year, one frozen source vintage per provider, and explicit release metadata.
          </p>
          <p>
            No hidden imputation is allowed. If a country-year is missing any core indicator, its score status is incomplete and unavailable scores remain null.
          </p>
        </div>
      </section>

      <section className="border border-slate-300 bg-slate-100 p-5">
        <h2 className="text-base font-semibold text-slate-950">
          Public caveats that stay visible
        </h2>
        <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-700 md:grid-cols-2">
          <li>Structural, not event-level: PSII does not prove who influenced whom.</li>
          <li>Governance-heavy by design: the index is theory-led.</li>
          <li>Authoritarian comparability remains imperfect, especially for information controls.</li>
          <li>Provider edition revisions can change historical scores across releases.</li>
          <li>Core v2 is revised and is not numerically identical to the published v1 chapter table.</li>
          <li>No canonical 2025 release is present in this Sprint 0 shell.</li>
        </ul>
      </section>
    </div>
  );
}
