import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import semver from "semver";

const {
  values: { write, preid }
} = parseArgs({
  options: { write: { type: "boolean" }, preid: { type: "string" } }
});

const bumps = ["major", "minor", "patch"];
const today = new Date().toISOString().slice(0, 10);
const unreleasedSection =
  /^## \[Unreleased\](?: - (?<bump>\S+))?\n(?<entries>[\s\S]*?)(?=^## \[|(?![\s\S]))/m;

const run = (command, ...args) =>
  execFileSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  });

const exitWith = (message) => {
  console.error(message);
  process.exit(1);
};

const readWorkspace = (location) => {
  const manifestPath = join(location, "package.json");
  const changelogPath = join(location, "docs/CHANGELOG.md");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const changelog = existsSync(changelogPath)
    ? readFileSync(changelogPath, "utf8")
    : "";
  const { bump, entries = "" } =
    changelog.match(unreleasedSection)?.groups ?? {};

  return {
    manifestPath,
    manifest,
    changelogPath,
    changelog,
    name: manifest.name,
    currentVersion: manifest.version,
    bump,
    hasEntries: entries.trim() !== "",
    isPublic: !manifest.private
  };
};

const getPublishedVersions = (name) => {
  try {
    return [JSON.parse(run("npm", "view", name, "versions", "--json"))].flat();
  } catch ({ stdout }) {
    if (JSON.parse(stdout).error.code === "E404") {
      return [];
    }
    throw new Error(`Could not get the published versions of ${name}`);
  }
};

const getTaggedVersions = () =>
  run("git", "tag", "--list", "v*")
    .split("\n")
    .map((tag) => tag.slice(1));

const getPreReleaseVersion = (version, existingVersions) => {
  const [latest] = semver.rsort(
    existingVersions.filter((existing) =>
      existing.startsWith(`${version}-${preid}.`)
    )
  );
  return latest ? semver.inc(latest, "prerelease") : `${version}-${preid}.0`;
};

const getAnchor = (version) => `${version.replaceAll(".", "")}---${today}`;

const root = readWorkspace(".");
const workspaces = JSON.parse(run("npm", "query", ".workspace")).map(
  ({ location }) => readWorkspace(location)
);
const publicWorkspaces = workspaces.filter(({ isPublic }) => isPublic);
const releasing = (preid ? publicWorkspaces : workspaces).filter(
  ({ hasEntries }) => hasEntries
);

const missingBumps = [root, ...workspaces]
  .filter(({ hasEntries, bump }) => hasEntries && !bumps.includes(bump))
  .map(
    ({ changelogPath }) =>
      `${changelogPath}: the "## [Unreleased]" heading must be followed by " - major", " - minor" or " - patch"`
  );
if (missingBumps.length) {
  exitWith(missingBumps.join("\n"));
}

for (const workspace of releasing) {
  const version = semver.inc(workspace.currentVersion, workspace.bump);
  workspace.stableVersion = version;
  workspace.manifest.version = preid
    ? getPreReleaseVersion(version, getPublishedVersions(workspace.name))
    : version;
}

const missingEntries = [];
for (const { manifest, name, changelogPath } of publicWorkspaces) {
  for (const type of ["dependencies", "peerDependencies"]) {
    for (const [dependencyName, range] of Object.entries(
      manifest[type] ?? {}
    )) {
      const dependency = releasing.find(({ name }) => name === dependencyName);
      if (!dependency || semver.satisfies(dependency.manifest.version, range)) {
        continue;
      }
      if (
        !releasing.some((workspace) => workspace.name === name) &&
        !semver.satisfies(dependency.stableVersion, range)
      ) {
        missingEntries.push(
          `${changelogPath}: needs an "[Unreleased]" entry, since ${dependencyName} ${dependency.stableVersion} will be outside of the "${range}" range that ${name} depends on`
        );
      }
      manifest[type][dependencyName] = `^${dependency.manifest.version}`;
    }
  }
}
if (missingEntries.length) {
  exitWith(missingEntries.join("\n"));
}

const publicReleases = releasing.filter(({ isPublic }) => isPublic);
if (!publicReleases.length) {
  const message = "No packages to release";
  if (write) {
    exitWith(message);
  }
  console.log(message);
  process.exit();
}

const rootVersion = semver.inc(root.currentVersion, root.bump ?? "patch");
root.manifest.version = preid
  ? getPreReleaseVersion(rootVersion, getTaggedVersions())
  : rootVersion;

for (const { name, currentVersion, manifest } of [root, ...releasing]) {
  console.log(`${name}: ${currentVersion} -> ${manifest.version}`);
}

if (write) {
  for (const { manifestPath, manifest } of [root, ...workspaces]) {
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }

  if (!preid) {
    const releasedPackages = publicReleases
      .map(
        ({ name, manifest: { version }, changelogPath }) =>
          `- [${name} ${version}](../${changelogPath}#${getAnchor(version)})`
      )
      .join("\n");

    for (const { changelogPath, changelog, manifest } of [root, ...releasing]) {
      const released =
        changelogPath === root.changelogPath
          ? `\n### Released\n\n${releasedPackages}\n`
          : "";
      writeFileSync(
        changelogPath,
        changelog.replace(
          unreleasedSection,
          (section, bump, entries) =>
            `## [Unreleased]\n\n## [${manifest.version}] - ${today}\n${released}${entries}`
        )
      );
    }
  }

  run("npm", "install", "--package-lock-only", "--no-audit", "--no-fund");
}
