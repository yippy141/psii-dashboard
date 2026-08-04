import { CaveatCallout } from "@/components/psii/CaveatCallout";
import { ScoreDirectionNote } from "@/components/psii/ScoreDirectionNote";
import { VersionSeparationNotice } from "@/components/psii/VersionSeparationNotice";
import {
  IDENTITY,
  NORMALIZATION_NOTES,
  PUBLIC_CAVEATS,
} from "@/lib/psii/methodology";
import { buildExplorerModel } from "@/lib/psii/model";

export const metadata = {
  title: "Methodology · Private Sector Influence Index",
  description:
    "How PSII Core v2 is built: indicators, normalization, weights, and the limitations that stay public.",
};

/* The indicator list is generated from config/psii_core_v2_scoring_config.json,
   the same file the Python pipeline scores from. The previous hardcoded list
   documented four economic indicators including export and import *market*
   concentration, neither of which the pipeline uses. A methodology page that
   describes a different model than the one that produced the numbers is the
   worst failure mode this product has, so it is now impossible for the two to
   disagree. */
export default function MethodologyPage() {
  const model = buildExplorerModel();

  return (
    <div className="mx-auto grid max-w-[75rem] gap-6 px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <p className="eyebrow" style={{ color: "var(--oxblood)" }}>
          Methodology
        </p>
        <h1 className="mt-3 font-serif text-[2.1rem] leading-[1.15] text-ink">
          How PSII Core v2 is built
        </h1>
        <p className="mt-4 font-serif text-[1.05rem] leading-[1.65] text-ink-2">
          {IDENTITY}
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <ScoreDirectionNote />
        <CaveatCallout title="What the score does not claim" />
      </div>

      <VersionSeparationNotice />

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Score formula
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
          Each dimension is the equal-weighted arithmetic mean of its normalized
          indicators. The overall Core v2 score applies theory-led dimension
          weights.
        </p>
        <div className="mono mt-4 border border-rule bg-paper px-4 py-3 text-[13px] text-ink">
          PSII ={" "}
          {model.dimensions
            .map(
              (dimension) =>
                `${dimension.canonicalWeight.toFixed(2)} · ${dimension.short}`,
            )
            .join("  +  ")}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {model.dimensions.map((dimension) => {
          const members = model.indicators.filter(
            (indicator) => indicator.dimension === dimension.key,
          );

          return (
            <article
              key={dimension.key}
              className="border border-rule border-l-2 border-l-oxblood bg-paper-2 p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
                  {dimension.label}
                </h2>
                <span className="mono shrink-0 text-[1.05rem] font-medium text-ink">
                  {Math.round(dimension.canonicalWeight * 100)}%
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">
                {dimension.note} Equal-weighted mean of {members.length}{" "}
                normalized indicators.
              </p>
              <ul className="mt-3 grid gap-2">
                {members.map((indicator) => (
                  <li
                    key={indicator.key}
                    className="border-t border-rule pt-2 text-[12.5px] leading-relaxed text-ink"
                  >
                    <span className="block">
                      {indicator.short}
                      {indicator.inverted && (
                        <span className="text-ink-3"> (inverted)</span>
                      )}
                    </span>
                    <span className="mono mt-0.5 block text-[10.5px] text-ink-3">
                      {indicator.provider} · {indicator.key}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Normalization
        </h2>
        <ul className="mt-3 grid list-disc gap-2 pl-5 text-[13px] leading-relaxed text-ink-2">
          {NORMALIZATION_NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Release discipline
        </h2>
        <div className="mt-3 grid gap-4 text-[13px] leading-relaxed text-ink-2 md:grid-cols-2">
          <p>
            A canonical annual release requires every core indicator for the same
            reference year, one frozen source vintage per provider, and explicit
            release metadata.
          </p>
          <p>
            No hidden imputation is allowed. If a country-year is missing any
            core indicator, its score status is incomplete, its scores stay null,
            and the missing indicators are listed.
          </p>
        </div>
        <p className="mono mt-4 border-t border-rule pt-3 text-[11px] text-ink-3">
          Displayed release {model.release.tag} · methodology{" "}
          {model.release.methodologyVersion} · coverage{" "}
          {model.release.coverage.rows_complete} of{" "}
          {model.release.coverage.rows_total} country-years
        </p>
      </section>

      <section className="border border-rule bg-paper-2 p-5">
        <h2 className="font-serif text-[1.05rem] leading-tight text-ink">
          Limitations that stay public
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PUBLIC_CAVEATS.map((caveat) => (
            <div
              key={caveat.heading}
              className="border-l-2 border-conf-medium pl-4"
            >
              <h3 className="text-[13px] font-semibold text-ink">
                {caveat.heading}
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">
                {caveat.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
