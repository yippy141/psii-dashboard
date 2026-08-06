"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StatusTag } from "@/components/psii/StatusTag";
import { SCORE_DIRECTION } from "@/lib/psii/methodology";
import type { ExplorerModel } from "@/lib/psii/model";
import {
  CANONICAL_PRESET,
  DIMENSION_ORDER,
  detectPreset,
  normalizeWeights,
  rankBy,
  weightedScore,
  type Weights,
} from "@/lib/psii/scoring";
import { ComparePanel } from "./ComparePanel";
import { CountryDetail } from "./CountryDetail";
import { DataTableSheet } from "./DataTableSheet";
import { MethodologySheet } from "./MethodologySheet";
import { RankList } from "./RankList";
import { ScoreScatter } from "./ScoreScatter";
import { publishedBand } from "./SensitivityPanel";
import { WeightMix } from "./WeightMix";

const CANONICAL_RAW: Weights = {
  governance: CANONICAL_PRESET.weights.governance * 100,
  economic: CANONICAL_PRESET.weights.economic * 100,
  information: CANONICAL_PRESET.weights.information * 100,
};

type Mode = "explore" | "compare";

/* State lives in the URL rather than localStorage. A reader who shares a link
   to a non-canonical weighting sends the weighting with it, and arriving at the
   page fresh always starts from the published model rather than from whatever
   the last visitor happened to drag a slider to. */
function readUrlState(model: ExplorerModel, params: URLSearchParams) {
  const isoCodes = new Set(model.countries.map((country) => country.iso3));

  const weightParam = params.get("w");
  const parsedWeights = weightParam?.split("-").map(Number);
  const weights =
    parsedWeights?.length === 3 &&
    parsedWeights.every((value) => Number.isFinite(value) && value >= 0) &&
    parsedWeights.some((value) => value > 0)
      ? {
          governance: parsedWeights[0],
          economic: parsedWeights[1],
          information: parsedWeights[2],
        }
      : null;

  const axis = params.get("x");
  const mode = params.get("m");
  const selected = params.get("c")?.toUpperCase();
  const compare = params
    .get("v")
    ?.split(",")
    .map((code) => code.toUpperCase())
    .filter((code) => isoCodes.has(code));

  return {
    weights,
    axis: model.axes.some((option) => option.key === axis) ? axis : null,
    mode: mode === "compare" || mode === "explore" ? (mode as Mode) : null,
    selected: selected && isoCodes.has(selected) ? selected : null,
    compare: compare && compare.length >= 2 ? compare.slice(0, 3) : null,
  };
}

export function ExplorerClient({ model }: { model: ExplorerModel }) {
  const { countries, dimensions, indicators, axes, release } = model;

  /* The page is statically prerendered, so this component sits inside a
     Suspense boundary: the prerender sees empty params and renders the
     canonical model, and the client render sees the real link state. Reading
     them in the initializers keeps a shared link correct on first paint. */
  const searchParams = useSearchParams();
  const initial = useMemo(
    () => readUrlState(model, new URLSearchParams(searchParams.toString())),
    // Only the link the reader arrived on seeds state; later edits flow the
    // other way, from state out to the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model],
  );

  const [raw, setRaw] = useState<Weights>(initial.weights ?? CANONICAL_RAW);
  const [xAxisKey, setXAxisKey] = useState(
    initial.axis ?? axes[0]?.key ?? "governance",
  );
  const [mode, setMode] = useState<Mode>(initial.mode ?? "explore");
  const [selected, setSelected] = useState(
    initial.selected ?? countries[0]?.iso3 ?? "",
  );
  const [compareSet, setCompareSet] = useState<string[]>(
    initial.compare ?? countries.slice(0, 2).map((country) => country.iso3),
  );
  const [showIndicators, setShowIndicators] = useState(false);
  const [sheet, setSheet] = useState<"table" | "methodology" | null>(null);

  const weights = useMemo(() => normalizeWeights(raw), [raw]);
  const activePreset = useMemo(() => detectPreset(raw), [raw]);
  const isCanonicalWeighting = activePreset === "canonical";

  useEffect(() => {
    const params = new URLSearchParams();

    if (!isCanonicalWeighting) {
      params.set(
        "w",
        DIMENSION_ORDER.map((key) => Math.round(raw[key])).join("-"),
      );
    }

    if (xAxisKey !== axes[0]?.key) params.set("x", xAxisKey);
    if (mode !== "explore") params.set("m", mode);
    if (mode === "compare") {
      params.set("v", compareSet.join(","));
    } else {
      params.set("c", selected);
    }

    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname,
    );
  }, [
    raw,
    xAxisKey,
    mode,
    selected,
    compareSet,
    isCanonicalWeighting,
    axes,
  ]);

  const ranked = useMemo(
    () => rankBy(countries, (country) => weightedScore(country.dimensions, weights)),
    [countries, weights],
  );

  const baselineRank = useMemo(() => {
    const map: Record<string, number> = {};

    rankBy(countries, (country) => country.canonicalScore).forEach((entry) => {
      map[entry.item.iso3] = entry.rank;
    });

    return map;
  }, [countries]);

  const axis = axes.find((option) => option.key === xAxisKey) ?? axes[0];

  const points = useMemo(
    () =>
      countries.map((country) => ({
        country,
        x:
          axis.kind === "dimension"
            ? country.dimensions[
                axis.key as keyof typeof country.dimensions
              ]
            : country.indicators[axis.key],
        y: weightedScore(country.dimensions, weights),
      })),
    [countries, axis, weights],
  );

  const sensitivityDomain = useMemo(() => {
    const bands = countries
      .map(publishedBand)
      .filter((band): band is NonNullable<typeof band> => band !== null);

    if (bands.length === 0) {
      return [0, 1] as [number, number];
    }

    const low = Math.min(...bands.map((band) => band.min));
    const high = Math.max(...bands.map((band) => band.max));
    const pad = (high - low) * 0.06 || 0.02;

    return [
      Math.max(0, low - pad),
      Math.min(1, high + pad),
    ] as [number, number];
  }, [countries]);

  const selectedCountry =
    countries.find((country) => country.iso3 === selected) ?? countries[0];

  /* Countries whose published score band overlaps the selected country's.
     Their ordering against it is not resolved by this release. */
  const overlapping = useMemo(() => {
    const band = publishedBand(selectedCountry);

    if (!band) {
      return [];
    }

    return countries
      .filter((country) => {
        if (country.iso3 === selectedCountry.iso3) {
          return false;
        }

        const other = publishedBand(country);

        return other ? other.min <= band.max && other.max >= band.min : false;
      })
      .map((country) => country.iso3);
  }, [countries, selectedCountry]);

  const handleSelect = useCallback(
    (iso3: string) => {
      if (mode === "compare") {
        setCompareSet((previous) => {
          if (previous.includes(iso3)) {
            return previous.length > 2
              ? previous.filter((code) => code !== iso3)
              : previous;
          }

          return previous.length >= 3
            ? [previous[1], previous[2], iso3]
            : [...previous, iso3];
        });

        return;
      }

      setSelected(iso3);
    },
    [mode],
  );

  const switchMode = (next: Mode) => {
    if (next === "compare" && compareSet.length < 2) {
      const seed = [selected];

      for (const entry of ranked) {
        if (seed.length >= 2) break;
        if (!seed.includes(entry.item.iso3)) seed.push(entry.item.iso3);
      }

      setCompareSet(seed);
    }

    setMode(next);
  };

  const highlighted = mode === "compare" ? compareSet : [selected];
  const compareCountries = compareSet
    .map((iso3) => countries.find((country) => country.iso3 === iso3))
    .filter((country): country is NonNullable<typeof country> =>
      country !== undefined,
    );

  return (
    <div>
      {/* Toolbar */}
      <div className="border-b border-rule bg-paper-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif text-[1.25rem] leading-tight text-ink">
              Model explorer
            </h1>
            <span className="mono text-[10px] uppercase tracking-[0.12em] text-ink-3">
              {release.methodologyVersion} · ref year{" "}
              {release.referenceYear ?? "not set"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusTag
              status="draft"
              title="This release is a provisional draft. No canonical release is currently selected."
            >
              draft release
            </StatusTag>
            <button
              type="button"
              onClick={() => setSheet("table")}
              className="mono border border-rule-2 bg-paper px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
            >
              Data table
            </button>
            <button
              type="button"
              onClick={() => setSheet("methodology")}
              className="mono border border-rule-2 bg-paper px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink"
            >
              Methodology
            </button>
          </div>
        </div>
        <p className="border-t border-rule px-4 py-2 text-[11.5px] leading-relaxed text-ink-2 sm:px-6">
          <span className="eyebrow mr-2" style={{ color: "var(--oxblood)" }}>
            Read it as
          </span>
          {SCORE_DIRECTION}
        </p>
      </div>

      {/* Instrument. Three panes side by side on wide screens, stacked below. */}
      <div className="lg:flex lg:h-[calc(100dvh-13rem)] lg:min-h-[36rem]">
        <aside className="flex flex-col border-b border-rule bg-paper-2 lg:w-[19rem] lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="border-b border-rule px-4 py-4">
            <WeightMix
              dimensions={dimensions}
              raw={raw}
              activePreset={activePreset}
              onChange={setRaw}
              onReset={() => setRaw(CANONICAL_RAW)}
            />
          </div>

          <div className="border-b border-rule px-4 py-3">
            <div className="eyebrow">Mode</div>
            <div className="mt-2 flex gap-1.5">
              {(["explore", "compare"] as Mode[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => switchMode(option)}
                  aria-pressed={mode === option}
                  className={`flex-1 border px-2.5 py-1.5 text-[11.5px] font-medium capitalize transition-colors duration-150 ${
                    mode === option
                      ? "border-ink bg-ink text-paper"
                      : "border-rule-2 bg-paper text-ink hover:border-ink"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-ink-3">
              {mode === "explore"
                ? "Select a country to inspect it."
                : "Select countries to add or remove them, up to three."}
            </p>
          </div>

          <div className="min-h-0 flex-1 px-3 py-3 lg:overflow-y-auto">
            <div className="flex items-baseline justify-between px-1.5 pb-2">
              <span className="eyebrow">Ranked</span>
              <span
                className="eyebrow"
                title="Rank movement against the canonical 50/35/15 weighting"
              >
                Δ vs canonical
              </span>
            </div>
            <RankList
              entries={ranked}
              baselineRank={baselineRank}
              highlighted={highlighted}
              onSelect={handleSelect}
            />
          </div>
        </aside>

        <main className="flex min-w-0 flex-col border-b border-rule lg:flex-1 lg:border-b-0">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule px-4 py-3 sm:px-5">
            <div>
              <div className="eyebrow">Score landscape</div>
              <p className="mt-0.5 font-serif text-[15px] text-ink">
                PSII resilience against a structural axis
              </p>
            </div>
            <label className="flex items-center gap-2">
              <span className="eyebrow">X axis</span>
              <select
                value={xAxisKey}
                onChange={(event) => setXAxisKey(event.target.value)}
                className="border border-rule-2 bg-paper px-2 py-1.5 text-[12px] text-ink"
              >
                {axes.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* The chart measures itself, so it needs a parent with a definite
              height. Absolute positioning inside a flex child gives it one
              without depending on a percentage of an auto-height ancestor. */}
          <div className="relative h-[24rem] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1">
            <div className="absolute inset-2">
              <ScoreScatter
                points={points}
                axis={axis}
                highlighted={highlighted}
                onSelect={handleSelect}
              />
            </div>
          </div>

          <p className="border-t border-rule px-4 py-2.5 text-[10.5px] leading-relaxed text-ink-3 sm:px-5">
            Dashed lines mark the median of these {countries.length} countries.
            They describe this set, not a threshold in the methodology. Points
            are positioned by score; the highlighted country is drawn in the
            accent.
          </p>
        </main>

        <aside className="bg-paper-2 lg:w-[23rem] lg:shrink-0 lg:overflow-y-auto lg:border-l lg:border-rule">
          {mode === "compare" ? (
            <div>
              <header className="border-b border-rule px-5 py-4">
                <div className="eyebrow">Compare</div>
                <h2 className="mt-1 font-serif text-[1.2rem] leading-tight text-ink">
                  {compareCountries.length} countries
                </h2>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-3">
                  Every bar sits on the same 0 to 1 track, so reading down a
                  column compares like with like.
                </p>
              </header>
              <div className="px-5 py-4 pb-8">
                <ComparePanel
                  countries={compareCountries}
                  dimensions={dimensions}
                  weights={weights}
                  onRemove={handleSelect}
                />
              </div>
            </div>
          ) : (
            <CountryDetail
              country={selectedCountry}
              allCountries={countries}
              dimensions={dimensions}
              indicators={indicators}
              weights={weights}
              ranked={ranked}
              baselineRank={baselineRank}
              sensitivityDomain={sensitivityDomain}
              overlapping={overlapping}
              showIndicators={showIndicators}
              onToggleIndicators={() => setShowIndicators((value) => !value)}
            />
          )}
        </aside>
      </div>

      <DataTableSheet
        open={sheet === "table"}
        onClose={() => setSheet(null)}
        ranked={ranked}
        baselineRank={baselineRank}
        dimensions={dimensions}
        release={release}
        isCanonicalWeighting={isCanonicalWeighting}
        onSelect={(iso3) => {
          setMode("explore");
          setSelected(iso3);
          setSheet(null);
        }}
      />
      <MethodologySheet
        open={sheet === "methodology"}
        onClose={() => setSheet(null)}
        model={model}
      />
    </div>
  );
}
