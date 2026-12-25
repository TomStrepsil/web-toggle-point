import getPackages from "./get_packages";

const changeLogLocation = "docs/CHANGELOG.md";
const unreleasedSection =
  /^## \[Unreleased\].*\n([\s\S]*?)(?=^## \[|(?![\s\S]))/m;

const getUnreleasedEntries = (changeLog) =>
  changeLog.match(unreleasedSection)?.[1].trim();

const hasNewEntries = async (expectedChangeLogLocation) => {
  const diff = await danger.git.diffForFile(expectedChangeLogLocation);
  return (
    !!diff &&
    getUnreleasedEntries(diff.after) !== getUnreleasedEntries(diff.before)
  );
};

const errorIfNoChangelog = async ({
  fileMatches,
  expectedChangeLogLocation,
  locationDescription
}) => {
  const { edited } = danger.git.fileMatch(
    ...fileMatches,
    `!${expectedChangeLogLocation}`
  );
  if (edited && !(await hasNewEntries(expectedChangeLogLocation))) {
    fail(
      `Please add an entry to the "[Unreleased]" section of ${expectedChangeLogLocation} for changes to ${locationDescription}`
    );
  }
};

schedule(async (resolve) => {
  const packages = await getPackages();
  const togglePackages = packages.filter(({ location }) => !location.includes("peripheral"));
  const packageLocations = togglePackages.map(({ location }) => location);
  await errorIfNoChangelog({
    fileMatches: ["**/*", `!{${packageLocations.join(",")}}/**/*` , "!package-lock.json"],
    expectedChangeLogLocation: changeLogLocation,
    locationDescription: "the repo root"
  });
  for (const { location, name } of togglePackages) {
    await errorIfNoChangelog({
      fileMatches: [`${location}/**/*`],
      expectedChangeLogLocation: `${location}/${changeLogLocation}`,
      locationDescription: `package "${name}"`
    });
  }

  resolve();
});
