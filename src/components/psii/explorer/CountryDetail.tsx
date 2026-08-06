"use client";

import Link from "next/link";
import { formatFixed, formatRankDelta } from "@/lib/psii/format";
import type { DimensionMeta, ExplorerCountry, IndicatorMeta } from "@/lib/psii/model";
import { percentileOf, type RankedEntry, type Weights } from "@/lib/psii/scoring";
import { DimensionBars } from "./DimensionBars";
import { SensitivityPanel } from "./SensitivityPanel";

type CountryDetailProps = {
  country: ExplorerCountry;
  allCountries: ExplorerCountry[];
  dimensions: DimensionMeta[];
  indicators: IndicatorMeta[];
  weights: Weights;
  ranked: RankedEntry<ExplorerCountry>[];
  baselineRank: Record<string, number>;
  sensitivityDomain: [number, number];
  overlapping: string[];
  showIndicators: boolean;
  onToggleIndicators: () => void;
};

function tierPhrase(score: number): string {
  if (score >= 0.78) {
    return "sits among the most structurally resilient countries in this set";
  }

  if (score >= 0.6) {
    return "sits in the upper-middle band of this set";
  }

  if (score >= 0.5) {
    return "sits in the lower-middle band of this set";
  }

  return "is among the more structurally exposed countries in this set";
}

export function CountryDetail({
  country,
  allCountries,
  dimensions,
  indicators,
  weights,
  ranked,
  baselineRank,
  sensitivityDomain,
  overlapping,
  showIndicators,
  onToggleIndicators,
}: CountryDetailProps) {
  const entry = ranked.find((item) => item.item.iso3 === country.iso3);
  const score = entry?.score ?? country.canonicalScore;
  const rank = entry?.rank ?? 0;
  const delta = (baselineRank[country.iso3] ?? rank) - rank;

  const dimensionPercentiles = new Map(
    dimensions.map((dimension) => [
      dimension.key,
      percentileOf(
        allCountries.map((item) => item.dimensions[dimension.key]),
        country.dimensions[dimension.key],
      ),
    ]),
  );

  const sortedDimensions = [...dimensions].sort(
    (a, b) =>
      (dimensionPercentiles.get(b.key) ?? 0) -
      (dimensionPercentiles.get(a.key) ?? 0),
  );
  const strongest = sortedDimensions[0];
  const weakest = sortedDimensions[sortedDimensions.length - 1];

  const indicatorDeltas = indicators.map((indicator) => {
    const peerMean =
      allCountries.reduce(
        (total, item) => total + item.indicators[indicator.key],
        0,
      ) / allCountries.length;

    return {
      indicator,
      value: country.indicators[indicator.key],
      delta: country.indicators[indicator.key] - peerMean,
    };
  });

  const lifts = [...indicatorDeltas]
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 2);
  const drags = [...indicatorDeltas]
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 2);

  return (
    <div key={country.iso3} className="anim-fade">
      <header className="border-b border-rule px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mono text-[10px] uppercase tracking-[0.12em] text-ink-3">
              {country.region} · {country.iso3}
            </div>
            <h2 className="mt-1 font-serif text-[1.6rem] leading-tight text-ink">
              {country.name}
            </h2>
          </div>
          <div className="shrink-0 text-right">
            <div className="mono text-[1.85rem] font-medium leading-none text-ink">
              {formatFixed(score)}
            </div>
            <div className="mono mt-1 text-[10.5px] text-ink-3">
              rank #{rank} of {ranked.length}
              {delta !== 0 && (
                <span
                  className="ml-1 font-medium"
                  style={{
                    color:
                      delta > 0
                        ? "var(--confidence-high)"
                        : "var(--oxblood)",
                  }}
                >
                  {formatRankDelta(delta)}
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          href={`/country/${country.iso3.toLowerCase()}`}
          className="mono mt-3 inline-block text-[10px] uppercase tracking-[0.1em] text-oxblood underline decoration-oxblood/35 underline-offset-2 hover:decoration-oxblood"
        >
          Open full country card
        </Link>
      </header>

      <section className="border-b border-rule px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="eyebrow">Dimension breakdown</span>
          <button
            type="button"
            onClick={onToggleIndicators}
            className="mono border border-rule-2 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            {showIndicators ? "Hide indicators" : "Show indicators"}
          </button>
        </div>
        <div className="mt-3">
          <DimensionBars
            country={country}
            dimensions={dimensions}
            indicators={indicators}
            weights={weights}
            showIndicators={showIndicators}
          />
        </div>
        <p className="mt-2.5 text-[10px] leading-relaxed text-ink-3">
          Bar is the dimension score on a 0 to 1 scale. The vertical mark is that
          dimension&apos;s weighted contribution to the PSII total at the current
          weights.
        </p>
      </section>

      <section className="border-b border-rule px-5 py-4">
        <SensitivityPanel
          country={country}
          weights={weights}
          domain={sensitivityDomain}
          overlapping={overlapping}
        />
      </section>

      <section className="px-5 py-4 pb-8">
        <span className="eyebrow">Why it scores this way</span>
        <p className="mt-2.5 font-serif text-[13.5px] leading-[1.62] text-ink-2">
          Under the current weighting,{" "}
          <span className="font-medium text-ink">{country.name}</span> scores{" "}
          <span className="mono font-medium text-ink">{formatFixed(score)}</span>{" "}
          and ranks{" "}
          <span className="font-medium text-ink">
            #{rank} of {ranked.length}
          </span>
          . It {tierPhrase(score)}. The result is carried by its{" "}
          <span className="font-medium text-ink">
            {strongest.short.toLowerCase()}
          </span>{" "}
          dimension, at the{" "}
          {Math.round((dimensionPercentiles.get(strongest.key) ?? 0) * 100)}th
          percentile of these {allCountries.length} countries, and held back most
          by{" "}
          <span className="font-medium text-ink">
            {weakest.short.toLowerCase()}
          </span>
          , at the{" "}
          {Math.round((dimensionPercentiles.get(weakest.key) ?? 0) * 100)}th
          percentile.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div
              className="eyebrow"
              style={{ color: "var(--confidence-high)" }}
            >
              Lifts the score
            </div>
            <ul className="mt-1.5 grid gap-2">
              {lifts.map((item) => (
                <DriverRow key={item.indicator.key} {...item} emphasis />
              ))}
            </ul>
          </div>
          <div>
            <div className="eyebrow" style={{ color: "var(--oxblood)" }}>
              Drags it down
            </div>
            <ul className="mt-1.5 grid gap-2">
              {drags.map((item) => (
                <DriverRow key={item.indicator.key} {...item} />
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-ink-3">
          Drivers are the indicators furthest from the mean of these{" "}
          {allCountries.length} countries. They describe the arithmetic of the
          score, not a causal account of the country.
        </p>
      </section>
    </div>
  );
}

type DriverRowProps = {
  indicator: IndicatorMeta;
  value: number;
  delta: number;
  emphasis?: boolean;
};

function DriverRow({ indicator, value, delta, emphasis }: DriverRowProps) {
  return (
    <li
      title={`${indicator.short}. Source: ${indicator.provider}. ${indicator.note} ${
        delta >= 0 ? "Above" : "Below"
      } the set mean by ${formatFixed(Math.abs(delta), 2)}.`}
    >
      <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
        <span className="truncate text-ink">{indicator.short}</span>
        <span className="mono shrink-0 text-ink-3">
          {formatFixed(value, 2)}
        </span>
      </div>
      <div className="mt-1 h-1 bg-paper-3">
        <div
          className="h-full"
          style={{
            width: `${Math.max(0, Math.min(1, value)) * 100}%`,
            background: emphasis ? "var(--mark)" : "var(--mark-mute)",
          }}
        />
      </div>
    </li>
  );
}
