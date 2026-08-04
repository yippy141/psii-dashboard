/* Server-only. Builds the serializable model the explorer runs on.

   Design rule: the explorer never carries its own copy of the data. Indicator
   values are read from the same harmonized table and the same scoring config
   the Python pipeline consumes, then checked against the published release.
   If the two ever disagree the build fails rather than shipping a second,
   quietly divergent set of scores. */

import { readFileSync } from "node:fs";
import path from "node:path";
import { getDisplayRelease, getReleaseContext, getRobustnessData } from "./data";
import {
  DIMENSION_ORDER,
  WEIGHT_PRESETS,
  weightedScore,
} from "./scoring";
import type { DimensionKey, PsiiRelease } from "./types";

const projectRoot = process.cwd();
const scoringConfigPath = path.join(
  projectRoot,
  "config",
  "psii_core_v2_scoring_config.json",
);
const harmonizedPath = path.join(
  projectRoot,
  "data",
  "harmonized",
  "psii_core_v2_harmonized_2024_draft.csv",
);

type IndicatorTransform = "scale_100" | "pass_unit" | "invert_unit";

type ScoringConfig = {
  methodology_version: string;
  dimension_weights: Record<DimensionKey, number>;
  dimensions: Record<DimensionKey, string[]>;
  indicators: Record<
    string,
    {
      transform: IndicatorTransform;
      dimension: DimensionKey;
      required: boolean;
      provider: string;
    }
  >;
  display_rounding_decimals: number;
};

/* ---------------------------------------------------------------------------
   Presentation metadata.
   These are UI labels only. They carry no weight in any score and are kept
   separate from config/psii_core_v2_scoring_config.json on purpose, so that
   editing a label can never change a published number.
   -------------------------------------------------------------------------*/
const INDICATOR_COPY: Record<string, { short: string; note: string }> = {
  wgi_control_of_corruption: {
    short: "Control of corruption",
    note: "Capture of the state by elites and private interests.",
  },
  wgi_rule_of_law: {
    short: "Rule of law",
    note: "Confidence in and adherence to the rules of society.",
  },
  wgi_regulatory_quality: {
    short: "Regulatory quality",
    note: "Ability to formulate rules that permit private-sector development.",
  },
  wgi_government_effectiveness: {
    short: "Government effectiveness",
    note: "Quality and independence of the civil service.",
  },
  wgi_voice_accountability: {
    short: "Voice and accountability",
    note: "Citizens' ability to participate and hold power to account.",
  },
  vdem_egalitarian_democracy: {
    short: "Egalitarian democracy",
    note: "Protection of rights and resources across social groups.",
  },
  vdem_political_corruption: {
    short: "Political corruption",
    note: "Inverted, so a higher value means a cleaner political system.",
  },
  ti_cpi: {
    short: "Corruption perceptions",
    note: "Expert-assessed public-sector corruption.",
  },
  oecd_fdi_restrictiveness: {
    short: "FDI openness",
    note: "Inverted restrictiveness, so higher means more open to foreign capital.",
  },
  unctad_export_product_concentration: {
    short: "Export diversification",
    note: "Inverted concentration, so higher means a broader export base.",
  },
  unctad_import_product_concentration: {
    short: "Import diversification",
    note: "Inverted concentration, so higher means broader import sourcing.",
  },
  vdem_freedom_expression: {
    short: "Freedom of expression",
    note: "Freedom of expression and alternative sources of information.",
  },
  rsf_press_freedom: {
    short: "Press freedom",
    note: "Reporters Without Borders press-freedom score.",
  },
};

/* Display label only. Regions are never inputs to a score and are not part of
   the release contract; they exist so the table can be grouped and read. */
const REGION_BY_ISO3: Record<string, string> = {
  AUS: "Oceania",
  BRA: "South America",
  CHN: "East Asia",
  DEU: "Europe",
  GBR: "Europe",
  IDN: "Southeast Asia",
  IND: "South Asia",
  JPN: "East Asia",
  KHM: "Southeast Asia",
  MEX: "North America",
  MYS: "Southeast Asia",
  PHL: "Southeast Asia",
  SGP: "Southeast Asia",
  THA: "Southeast Asia",
  USA: "North America",
  VNM: "Southeast Asia",
};

const DIMENSION_COPY: Record<
  DimensionKey,
  { label: string; short: string; note: string }
> = {
  governance: {
    label: "Governance and elite capture",
    short: "Governance",
    note: "Quality of institutions and resistance to elite capture.",
  },
  economic: {
    label: "Economic structure and external dependence",
    short: "Economic",
    note: "Openness and structural diversification of the economy.",
  },
  information: {
    label: "Information environment and media independence",
    short: "Information",
    note: "Independence and plurality of the information space.",
  },
};

export type IndicatorMeta = {
  key: string;
  short: string;
  note: string;
  provider: string;
  dimension: DimensionKey;
  transform: IndicatorTransform;
  inverted: boolean;
};

export type DimensionMeta = {
  key: DimensionKey;
  label: string;
  short: string;
  note: string;
  canonicalWeight: number;
  indicatorKeys: string[];
};

export type ExplorerCountry = {
  iso3: string;
  name: string;
  region: string;
  year: number;
  /** Published dimension scores, straight from the release JSON. */
  dimensions: Record<DimensionKey, number>;
  /** Published overall score at canonical weights. */
  canonicalScore: number;
  /** Normalized 0-1 indicator values, derived from config + harmonized table. */
  indicators: Record<string, number>;
  /** Raw provider values, before normalization. */
  rawIndicators: Record<string, number>;
  sensitivity: {
    equal: number | null;
    governanceHeavy: number | null;
    economicHeavy: number | null;
    leaveOneOutMin: number | null;
    leaveOneOutMax: number | null;
  } | null;
};

export type ScatterAxis = {
  key: string;
  label: string;
  kind: "dimension" | "indicator";
};

export type ExplorerModel = {
  countries: ExplorerCountry[];
  dimensions: DimensionMeta[];
  indicators: IndicatorMeta[];
  axes: ScatterAxis[];
  release: {
    tag: string;
    methodologyVersion: string;
    referenceYear: number | null;
    generatedAtUtc: string;
    canonicalWeights: Record<DimensionKey, number>;
    coverage: PsiiRelease["coverage"];
    isSample: boolean;
    displayStatus: string;
    canonicalRelease: string | null;
  };
  displayDecimals: number;
};

/* -------------------------------------------------------------------------- */

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...body] = rows.filter((entry) => entry.length > 1);

  return body.map((entry) =>
    Object.fromEntries(header.map((name, index) => [name, entry[index] ?? ""])),
  );
}

function normalizeIndicator(
  transform: IndicatorTransform,
  raw: number,
): number {
  if (transform === "scale_100") {
    return raw / 100;
  }

  if (transform === "invert_unit") {
    return 1 - raw;
  }

  return raw;
}

function readScoringConfig(): ScoringConfig {
  return JSON.parse(readFileSync(scoringConfigPath, "utf-8")) as ScoringConfig;
}

/** Largest tolerated gap between a derived value and its published counterpart.
    The release rounds to 6 decimals, so anything above this is real drift. */
const DRIFT_TOLERANCE = 5e-6;

export function buildExplorerModel(): ExplorerModel {
  const config = readScoringConfig();
  const release = getDisplayRelease();
  const robustness = getRobustnessData();
  const harmonizedRows = parseCsv(readFileSync(harmonizedPath, "utf-8"));

  const indicatorKeys = Object.keys(config.indicators);
  const rowByIso3 = new Map(
    harmonizedRows.map((row) => [row.iso3.toUpperCase(), row]),
  );
  const robustnessByIso3 = new Map(
    (robustness?.records ?? []).map((record) => [
      record.iso3.toUpperCase(),
      record,
    ]),
  );

  const countries: ExplorerCountry[] = [];
  const driftReports: string[] = [];

  for (const record of release.records) {
    const iso3 = record.iso3.toUpperCase();
    const row = rowByIso3.get(iso3);

    if (!row) {
      throw new Error(
        `Release record ${iso3} has no matching row in the harmonized table.`,
      );
    }

    if (record.overall_score === null) {
      // Incomplete country-years keep null scores and are not charted.
      continue;
    }

    const indicators: Record<string, number> = {};
    const rawIndicators: Record<string, number> = {};

    for (const key of indicatorKeys) {
      const rawValue = Number(row[key]);

      if (!Number.isFinite(rawValue)) {
        throw new Error(
          `Indicator ${key} for ${iso3} is missing or not numeric in the harmonized table.`,
        );
      }

      const normalized = normalizeIndicator(
        config.indicators[key].transform,
        rawValue,
      );

      if (normalized < 0 || normalized > 1) {
        throw new Error(
          `Normalized ${key} for ${iso3} is ${normalized}, outside the 0-1 range.`,
        );
      }

      rawIndicators[key] = rawValue;
      indicators[key] = normalized;
    }

    // Integrity gate: dimensions derived here must match the published release.
    const derivedDimensions = {} as Record<DimensionKey, number>;

    for (const dimension of DIMENSION_ORDER) {
      const members = config.dimensions[dimension];
      const mean =
        members.reduce((total, key) => total + indicators[key], 0) /
        members.length;

      derivedDimensions[dimension] = mean;

      const published = record.dimensions[dimension];

      if (published === null) {
        continue;
      }

      if (Math.abs(mean - published) > DRIFT_TOLERANCE) {
        driftReports.push(
          `${iso3} ${dimension}: derived ${mean.toFixed(8)} vs published ${published.toFixed(8)}`,
        );
      }
    }

    const publishedDimensions = {
      governance: record.dimensions.governance ?? derivedDimensions.governance,
      economic: record.dimensions.economic ?? derivedDimensions.economic,
      information:
        record.dimensions.information ?? derivedDimensions.information,
    };

    const robustnessRecord = robustnessByIso3.get(iso3);

    // Second gate: recombining published dimensions at each preset weighting
    // must reproduce the published sensitivity columns. This is what makes the
    // weight sliders trustworthy rather than decorative.
    if (robustnessRecord) {
      for (const preset of WEIGHT_PRESETS) {
        const published = robustnessRecord[preset.publishedField];

        if (published === null) {
          continue;
        }

        const derived = weightedScore(publishedDimensions, preset.weights);

        if (Math.abs(derived - published) > DRIFT_TOLERANCE) {
          driftReports.push(
            `${iso3} ${preset.key}: derived ${derived.toFixed(8)} vs published ${published.toFixed(8)}`,
          );
        }
      }
    }

    countries.push({
      iso3,
      name: record.country_name,
      region: REGION_BY_ISO3[iso3] ?? "Not classified",
      year: record.year,
      dimensions: publishedDimensions,
      canonicalScore: record.overall_score,
      indicators,
      rawIndicators,
      sensitivity: robustnessRecord
        ? {
            equal: robustnessRecord.equal_weight_score,
            governanceHeavy: robustnessRecord.governance_heavy_score,
            economicHeavy: robustnessRecord.economic_heavy_score,
            leaveOneOutMin: robustnessRecord.leave_one_out_min,
            leaveOneOutMax: robustnessRecord.leave_one_out_max,
          }
        : null,
    });
  }

  if (driftReports.length > 0) {
    throw new Error(
      [
        "PSII integrity check failed: the explorer's derived values disagree with the published release.",
        "Rebuild the release from the pipeline before shipping, or fix the harmonized table.",
        ...driftReports.slice(0, 12),
      ].join("\n  "),
    );
  }

  const indicators: IndicatorMeta[] = indicatorKeys.map((key) => ({
    key,
    short: INDICATOR_COPY[key]?.short ?? key,
    note: INDICATOR_COPY[key]?.note ?? "",
    provider: config.indicators[key].provider,
    dimension: config.indicators[key].dimension,
    transform: config.indicators[key].transform,
    inverted: config.indicators[key].transform === "invert_unit",
  }));

  const dimensions: DimensionMeta[] = DIMENSION_ORDER.map((key) => ({
    key,
    label: DIMENSION_COPY[key].label,
    short: DIMENSION_COPY[key].short,
    note: DIMENSION_COPY[key].note,
    canonicalWeight: config.dimension_weights[key],
    indicatorKeys: config.dimensions[key],
  }));

  /* Scatter X-axis options: the three dimensions, then a short list of
     indicators that a reader is most likely to want to test a score against. */
  const featuredIndicatorAxes = [
    "ti_cpi",
    "oecd_fdi_restrictiveness",
    "rsf_press_freedom",
    "unctad_export_product_concentration",
    "wgi_rule_of_law",
  ];

  const axes: ScatterAxis[] = [
    ...dimensions.map((dimension) => ({
      key: dimension.key as string,
      label: `${dimension.short} dimension`,
      kind: "dimension" as const,
    })),
    ...featuredIndicatorAxes
      .filter((key) => indicatorKeys.includes(key))
      .map((key) => ({
        key,
        label: INDICATOR_COPY[key]?.short ?? key,
        kind: "indicator" as const,
      })),
  ];

  return {
    countries,
    dimensions,
    indicators,
    axes,
    release: getReleaseSummary(release),
    displayDecimals: config.display_rounding_decimals,
  };
}

function getReleaseSummary(release: PsiiRelease): ExplorerModel["release"] {
  const context = getReleaseContext();

  return {
    tag: release.release_tag,
    methodologyVersion: release.methodology_version,
    referenceYear: release.reference_year,
    generatedAtUtc: release.generated_at_utc,
    canonicalWeights: release.dimension_weights,
    coverage: release.coverage,
    isSample: context.isSample,
    displayStatus: context.displayEntry.status,
    canonicalRelease: context.index.current_canonical_release,
  };
}

export { DIMENSION_COPY, INDICATOR_COPY, REGION_BY_ISO3 };
