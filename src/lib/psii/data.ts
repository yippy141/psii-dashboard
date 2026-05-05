import releaseIndexJson from "../../../public/data/psii-release-index.json";
import sampleReleaseJson from "../../../public/data/psii_core_v2_sample_release.json";
import type { PsiiRecord, PsiiRelease, ReleaseContext, ReleaseIndex } from "./types";

const releaseIndex = releaseIndexJson as ReleaseIndex;
const sampleRelease = sampleReleaseJson as PsiiRelease;

export function getReleaseContext(): ReleaseContext {
  const activeEntry =
    releaseIndex.current_canonical_release === null
      ? undefined
      : releaseIndex.releases.find(
          (release) => release.tag === releaseIndex.current_canonical_release,
        );

  return {
    index: releaseIndex,
    release: sampleRelease,
    activeEntry,
    isSample:
      releaseIndex.current_canonical_release === null ||
      activeEntry?.status === "sample" ||
      sampleRelease.release_tag === "sample-dev" ||
      releaseIndex.status.includes("rebuild"),
  };
}

export function getSortedRecords(): PsiiRecord[] {
  return [...sampleRelease.records].sort((first, second) => {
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
  return sampleRelease.records.find(
    (record) => record.iso3.toLowerCase() === iso3.toLowerCase(),
  );
}

export function getCountryParams(): Array<{ iso3: string }> {
  return sampleRelease.records.map((record) => ({
    iso3: record.iso3.toLowerCase(),
  }));
}
