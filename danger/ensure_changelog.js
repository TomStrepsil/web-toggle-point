import getPackages from "./get_packages";

const changeLogLocation = "docs/CHANGELOG.md";
const levels = ["patch", "minor", "major"];
const topSection = /^## (.*)\n([\s\S]*?)(?=^## \[|(?![\s\S]))/m;

const getUnreleased = (changeLog = "") => {
  const [, heading = "", content = ""] = changeLog.match(topSection) ?? [];
  const isPresent = heading.startsWith("[Unreleased]");
  return {
    isPresent,
    level: levels.indexOf(heading.replace("[Unreleased] - ", "")),
    entries: (isPresent && content.match(/^ *- .+$/gm)) || []
  };
};

const checkChangelog = async ({
  fileMatches,
  expectedChangeLogLocation,
  locationDescription
}) => {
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
  const togglePackages = packages.filter(({ location }) => !location.includes("peripheral"));
  const packageLocations = togglePackages.map(({ location }) => location);
  await checkChangelog({
    fileMatches: ["**/*", `!{${packageLocations.join(",")}}/**/*` , "!package-lock.json"],
    expectedChangeLogLocation: changeLogLocation,
    locationDescription: "the repo root"
  });
  for (const { location, name } of togglePackages) {
    await checkChangelog({
      fileMatches: [`${location}/**/*`],
      expectedChangeLogLocation: `${location}/${changeLogLocation}`,
      locationDescription: `package "${name}"`
    });
  }

  resolve();
});
