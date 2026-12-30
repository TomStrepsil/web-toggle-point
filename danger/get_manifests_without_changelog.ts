import type { Package } from "./get_packages";

const developmentFields = ["devDependencies"];
const dependencyFields = [
  ...developmentFields,
  "dependencies",
  "optionalDependencies",
  "peerDependencies"
];

const getManifestsWithoutChangelog = async (packages: Package[]) => {
  if (danger.github?.pr.user.login !== "dependabot[bot]") {
    return [];
  }

  const manifests = [
    { path: "package.json", fieldsWithoutChangelog: dependencyFields },
    ...packages.map(({ location, private: isPrivate }) => ({
      path: `${location}/package.json`,
      fieldsWithoutChangelog: isPrivate ? dependencyFields : developmentFields
    }))
  ].filter(({ path }) => danger.git.modified_files.includes(path));

  const paths = await Promise.all(
    manifests.map(async ({ path, fieldsWithoutChangelog }) => {
      const changes = await danger.git.JSONDiffForFile(path);
      const needsNoChangelog = Object.keys(changes).every((field) =>
        fieldsWithoutChangelog.includes(field)
      );
      return needsNoChangelog ? [path] : [];
    })
  );
  return paths.flat();
};

export default getManifestsWithoutChangelog;
