import { execFileSync } from "child_process";
import { satisfies } from "semver";
import getPackages, { type Package } from "./get_packages";

interface PublishedPackage extends Package {
  nextVersion?: string;
}

interface DependencyCheck {
  dependent: PublishedPackage;
  range: string;
  name: string;
  hasVersionUpdate: boolean;
}

const getNextVersion = (location: string) => {
  try {
    return execFileSync(
      "bash",
      [
        ".github/actions/get-public-packages/get-next-version.sh",
        `${location}/package.json`
      ],
      { encoding: "utf8", stdio: "pipe" }
    ).trim();
  } catch (error) {
    fail((error as { stderr: string }).stderr.trim());
  }
};

const checkForUpdates = ({
  dependent,
  range,
  name,
  hasVersionUpdate
}: DependencyCheck) => {
  const { nextVersion } = dependent;
  if (nextVersion && !satisfies(nextVersion, range) && !hasVersionUpdate) {
    fail(
      `${dependent.name} will be updated to ${nextVersion}, outside of the "${range}" range that ${name} depends on. Please add an entry to the "[Unreleased]" section of the changelog of ${name}, so that it is also updated`
    );
  }
};

schedule(async (resolve) => {
  const publishedPackages = (await getPackages())
    .filter(({ private: isPrivate }) => !isPrivate)
    .map((details) => ({
      ...details,
      nextVersion: getNextVersion(details.location)
    }));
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
  resolve(undefined);
});
