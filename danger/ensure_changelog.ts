import { gt } from "semver";
import getManifestsWithoutChangelog from "./get_manifests_without_changelog";
import getPackages from "./get_packages";

interface ChangelogCheck {
  fileMatches: string[];
  expectedChangeLogLocation: string;
  locationDescription: string;
}

interface UnreleasedSection {
  isPresent: boolean;
  level: number;
  entries: string[];
}

const changeLogLocation = "docs/CHANGELOG.md";
const levels = ["patch", "minor", "major"];
const latestVersion = /^## \[(\d+\.\d+\.\d+)\]/m;
const topSection = /^## (.*)\n([\s\S]*?)(?=^## \[|(?![\s\S]))/m;

const getUnreleased = (changeLog = ""): UnreleasedSection => {
  const [, heading = "", content = ""] = changeLog.match(topSection) ?? [];
  const isPresent = heading.startsWith("[Unreleased]");
  return {
    isPresent,
    level: levels.findIndex((level) => heading === `[Unreleased] - ${level}`),
    entries: (isPresent && content.match(/^ *- .+$/gm)) || []
  };
};

const getLatestVersion = (changeLog = "") =>
  changeLog.match(latestVersion)?.[1];

const checkForNewVersion = async ({
  fileMatches,
  expectedChangeLogLocation,
  locationDescription
}: ChangelogCheck) => {
  const { edited } = danger.git.fileMatch(
    ...fileMatches,
    `!${expectedChangeLogLocation}`
  );
  const diff = await danger.git.diffForFile(expectedChangeLogLocation);
  const before = getLatestVersion(diff?.before);
  const after = getLatestVersion(diff?.after);
  const hasNewVersion = after && (!before || gt(after, before));
  if (edited && !hasNewVersion) {
    fail(
      `Please add a new version to ${expectedChangeLogLocation} for changes to ${locationDescription}`
    );
  }
};

const checkUnreleased = async ({
  fileMatches,
  expectedChangeLogLocation,
  locationDescription
}: ChangelogCheck) => {
  const { edited } = danger.git.fileMatch(
    ...fileMatches,
    `!${expectedChangeLogLocation}`
  );
  const diff = await danger.git.diffForFile(expectedChangeLogLocation);
  const before = getUnreleased(diff?.before);
  const after = getUnreleased(diff?.after);

  if (diff && !after.isPresent) {
    fail(
      `The top section of ${expectedChangeLogLocation} must be "[Unreleased]"`
    );
    return;
  }

  const hasNewEntry = after.entries.some(
    (entry) => !before.entries.includes(entry)
  );
  if (edited && !hasNewEntry) {
    fail(
      `Please add an entry to the "[Unreleased]" section of ${expectedChangeLogLocation} for changes to ${locationDescription}`
    );
  }

  const hasRemovedEntry = before.entries.some(
    (entry) => !after.entries.includes(entry)
  );
  if (after.level < before.level && !hasRemovedEntry) {
    fail(
      `The "[Unreleased]" heading of ${expectedChangeLogLocation} can't be lowered from "${levels[before.level]}", since no entries have been removed`
    );
  }
};

schedule(async (resolve) => {
  const packages = await getPackages();
  const packageLocations = packages.map(({ location }) => location);
  const exemptions = (await getManifestsWithoutChangelog(packages)).map(
    (path) => `!${path}`
  );
  await checkForNewVersion({
    fileMatches: [
      "**/*",
      `!{${packageLocations.join(",")}}/**/*`,
      "!package-lock.json",
      ...exemptions
    ],
    expectedChangeLogLocation: changeLogLocation,
    locationDescription: "the repo root"
  });
  for (const { location, name, private: isPrivate } of packages) {
    const checkChangelog = isPrivate ? checkForNewVersion : checkUnreleased;
    await checkChangelog({
      fileMatches: [`${location}/**/*`, ...exemptions],
      expectedChangeLogLocation: `${location}/${changeLogLocation}`,
      locationDescription: `package "${name}"`
    });
  }

  resolve(undefined);
});
