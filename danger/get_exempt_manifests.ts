import type { Package } from "./get_packages";

const developmentFields = ["devDependencies"];
const dependencyFields = [
  ...developmentFields,
  "dependencies",
  "optionalDependencies",
  "peerDependencies"
];

const getExemptManifests = async (packages: Package[]) => {
  if (danger.github?.pr.user.login !== "dependabot[bot]") {
    return [];
  }

  const manifests = [
    { path: "package.json", exemptFields: dependencyFields },
    ...packages.map(({ location, private: isPrivate }) => ({
      path: `${location}/package.json`,
      exemptFields: isPrivate ? dependencyFields : developmentFields
    }))
  ].filter(({ path }) => danger.git.modified_files.includes(path));

  const exemptPaths = await Promise.all(
    manifests.map(async ({ path, exemptFields }) => {
      const changes = await danger.git.JSONDiffForFile(path);
      const isExempt = Object.keys(changes).every((field) =>
        exemptFields.includes(field)
      );
      return isExempt ? [path] : [];
    })
  );
  return exemptPaths.flat();
};

export default getExemptManifests;
