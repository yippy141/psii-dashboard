"use client";

import Link from "next/link";
import { formatFixed } from "@/lib/psii/format";
import {
  IDENTITY,
  NORMALIZATION_NOTES,
  PUBLIC_CAVEATS,
  SCORE_DIRECTION,
} from "@/lib/psii/methodology";
import type { ExplorerModel } from "@/lib/psii/model";
import { Sheet } from "./Sheet";

type MethodologySheetProps = {
  open: boolean;
  onClose: () => void;
  model: ExplorerModel;
};

export function MethodologySheet({
  open,
  onClose,
  model,
}: MethodologySheetProps) {
  const formula = model.dimensions
    .map(
      (dimension) =>
        `${formatFixed(dimension.canonicalWeight, 2)} · ${dimension.short}`,
    )
    .join("  +  ");

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow="Methodology"
      title="How the index is built"
    >
      <div className="px-5 py-5 pb-16">
        <p className="font-serif text-[14px] leading-[1.65] text-ink-2">
          {IDENTITY}
        </p>

        <div className="mt-4 border border-rule bg-paper-2 px-3.5 py-3">
          <div className="eyebrow">Score direction</div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink">
            {SCORE_DIRECTION}
          </p>
        </div>

        <div className="mt-5">
          <div className="eyebrow">Formula</div>
          <div className="mono mt-2 border border-rule bg-paper-2 px-3.5 py-3 text-[12.5px] text-ink">
            PSII = {formula}
          </div>
        </div>

        <div className="mt-6">
          <div className="eyebrow">Dimensions and indicators</div>
          <div className="mt-2 grid gap-2.5">
            {model.dimensions.map((dimension) => {
              const members = model.indicators.filter(
                (indicator) => indicator.dimension === dimension.key,
              );

              return (
                <section
                  key={dimension.key}
                  className="border border-rule border-l-2 border-l-oxblood bg-paper-2 px-3.5 py-3"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[13px] font-semibold text-ink">
                      {dimension.label}
                    </h3>
                    <span className="mono shrink-0 text-[13px] font-semibold text-ink">
                      {Math.round(dimension.canonicalWeight * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink-2">
                    {dimension.note} Equal-weighted mean of {members.length}{" "}
                    normalized indicators.
                  </p>
                  <ul className="mt-2 grid gap-1">
                    {members.map((indicator) => (
                      <li
                        key={indicator.key}
                        className="flex items-baseline justify-between gap-3 border-t border-rule pt-1 text-[11px]"
                      >
                        <span className="text-ink">
                          {indicator.short}
                          {indicator.inverted && (
                            <span className="text-ink-3"> (inverted)</span>
                          )}
                        </span>
                        <span className="mono shrink-0 text-[10px] text-ink-3">
                          {indicator.provider}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <div className="eyebrow">Normalization</div>
          <ul className="mt-2 grid gap-1.5 pl-4 text-[12px] leading-relaxed text-ink-2 [&>li]:list-disc">
            {NORMALIZATION_NOTES.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 border border-rule bg-paper-2 px-3.5 py-3">
          <div className="eyebrow">Coverage</div>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-2">
            {model.release.coverage.rows_complete} of{" "}
            {model.release.coverage.rows_total} featured country-years complete.
            No hidden imputation. Incomplete country-years keep null scores and
            are not charted.
          </p>
        </div>

        <div className="mt-6">
          <div
            className="eyebrow"
            style={{ color: "var(--confidence-medium)" }}
          >
            Limitations that stay public
          </div>
          <div className="mt-2 grid gap-3">
            {PUBLIC_CAVEATS.map((caveat) => (
              <div
                key={caveat.heading}
                className="border-l-2 border-conf-medium pl-3"
              >
                <h3 className="text-[12.5px] font-semibold text-ink">
                  {caveat.heading}
                </h3>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-2">
                  {caveat.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/methodology"
          className="mono mt-6 inline-block border border-rule-2 px-3 py-2 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
        >
          Full methodology page
        </Link>
      </div>
    </Sheet>
  );
}
