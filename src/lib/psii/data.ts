import { readFileSync } from "node:fs";
import path from "node:path";
import type {
  PsiiRecord,
  PsiiRelease,
  PsiiRobustness,
  PsiiRobustnessRecord,
  ReleaseContext,
  ReleaseIndex,
} from "./types";

const dataDirectory = path.join(process.cwd(), "public", "data");
const releaseIndexPath = path.join(dataDirectory, "psii-release-index.json");
const robustnessFileName = "psii-core-v2-release-2026-1-2024-robustness.json";

function readJsonFile<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, "utf-8")) as T;
}

export function getReleaseIndex(): ReleaseIndex {
  return readJsonFile<ReleaseIndex>(releaseIndexPath);
}

function getDisplayReleaseEntry(releaseIndex: ReleaseIndex) {
  const displayEntry = releaseIndex.releases.find(
    (release) => release.tag === releaseIndex.current_display_release,
  );

  if (!displayEntry) {
    throw new Error(
      `No release entry found for current_display_release ${releaseIndex.current_display_release}.`,
    );
  }

  return displayEntry;
}

function getReleaseFilePath(fileName: string): string {
  const filePath = path.join(dataDirectory, fileName);
  const relativePath = path.relative(dataDirectory, filePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`Release file must live inside public/data: ${fileName}`);
  }

  return filePath;
}

export function getDisplayRelease(): PsiiRelease {
  const releaseIndex = getReleaseIndex();
  const displayEntry = getDisplayReleaseEntry(releaseIndex);

  return readJsonFile<PsiiRelease>(getReleaseFilePath(displayEntry.file));
}

export function getReleaseContext(): ReleaseContext {
  const releaseIndex = getReleaseIndex();
  const displayEntry = getDisplayReleaseEntry(releaseIndex);
  const displayRelease = readJsonFile<PsiiRelease>(
    getReleaseFilePath(displayEntry.file),
  );

  return {
    index: releaseIndex,
    release: displayRelease,
    displayEntry,
    isSample:
      displayEntry.status === "sample" ||
      displayRelease.release_tag === "sample-dev",
  };
}

export function getSortedRecords(): PsiiRecord[] {
  return [...getDisplayRelease().records].sort((first, second) => {
    if (first.overall_score === null && second.overall_score === null) {
      return first.country_name.localeCompare(second.country_name);
    }

    if (first.overall_score === null) {
      return 1;
    }

    if (second.overall_score === null) {
      return -1;
    }

    return second.overall_score - first.overall_score;
  });
}

export function getCountryRecord(iso3: string): PsiiRecord | undefined {
  return getDisplayRelease().records.find(
    (record) => record.iso3.toLowerCase() === iso3.toLowerCase(),
  );
}

export function getCountryParams(): Array<{ iso3: string }> {
  return getDisplayRelease().records.map((record) => ({
    iso3: record.iso3.toLowerCase(),
  }));
}

export function getRobustnessData(): PsiiRobustness | undefined {
  try {
    return readJsonFile<PsiiRobustness>(getReleaseFilePath(robustnessFileName));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }

    throw error;
  }
}

export function getCountryRobustnessRecord(
  iso3: string,
): PsiiRobustnessRecord | undefined {
  return getRobustnessData()?.records.find(
    (record) => record.iso3.toLowerCase() === iso3.toLowerCase(),
  );
}
