import { execFileSync } from "child_process";
import { satisfies } from "semver";
import getPackages from "./get_packages.js";

const getNextVersion = (location) => {
  try {
    return execFileSync(
      "bash",
      [
        ".github/actions/get-public-packages/get-next-version.sh",
        `${location}/package.json`
      ],
      { encoding: "utf8", stdio: "pipe" }
    ).trim();
  } catch ({ stderr }) {
    fail(stderr.trim());
  }
};

const checkForUpdates = ({ dependent, range, name, hasVersionUpdate }) => {
  const { nextVersion } = dependent;
  if (nextVersion && !satisfies(nextVersion, range) && !hasVersionUpdate) {
    fail(
      `${dependent.name} will be updated to ${nextVersion}, outside of the "${range}" range that ${name} depends on. Please add an entry to the "[Unreleased]" section of the changelog of ${name}, so that it is also updated`
    );
  }
};

schedule(async (resolve) => {
  getNextVersion(".");
  const packages = (await getPackages())
    .filter(({ location }) => !location.includes("peripheral"))
    .map((details) => ({
      ...details,
      nextVersion: getNextVersion(details.location)
    }));
  const publishedPackages = packages.filter(
    ({ private: isPrivate }) => !isPrivate
  );
  for (const {
    name,
    version,
    nextVersion,
    workspaceDependencies
  } of publishedPackages) {
    for (const [dependentName, range] of Object.entries(
      workspaceDependencies ?? {}
    )) {
      const dependent = publishedPackages.find(
        ({ name }) => name === dependentName
      );
      if (dependent) {
        checkForUpdates({
          dependent,
          range,
          name,
          hasVersionUpdate: nextVersion !== version
        });
      }
    }
  }
  resolve();
});
