import { TOGGLE_CONFIG } from "../../constants";
import { promisify } from "util";
import { join } from "path";
import validateConfigSchema from "./validateConfigSchema";
import type { ConfigFiles, FileSystem, ToggleConfig } from "../../types";

interface ConfigFileParams {
  configFiles: ConfigFiles;
  fileSystem: FileSystem;
  directory: string;
  appRoot: string;
}

type ReadTextFile = (
  path: string,
  encoding: "utf-8",
  callback: (error: Error | null, content: string) => void
) => void;

const readFile = ({
  fileSystem: { readFile },
  path
}: {
  fileSystem: FileSystem;
  path: string;
}) => promisify(readFile as ReadTextFile)(path, "utf-8");

const fileExists = async (fileSystem: FileSystem, path: string) => {
  const stat = promisify(
    fileSystem.stat as (
      path: string,
      callback: (error: Error | null, stats: { isFile(): boolean }) => void
    ) => void
  );
  try {
    return (await stat(path)).isFile();
  } catch {} // eslint-disable-line no-empty
  return false;
};

const ensureConfigFile = async ({
  configFiles,
  fileSystem,
  directory,
  appRoot
}: ConfigFileParams) => {
  if (!configFiles.has(directory)) {
    let configFile: ToggleConfig | null = null;
    const path = `${join(appRoot, directory, TOGGLE_CONFIG)}`;
    if (await fileExists(fileSystem, path)) {
      configFile = JSON.parse(await readFile({ fileSystem, path }));
      validateConfigSchema({ configFile, appRoot, path });
    }
    configFiles.set(directory, configFile);
  }
};

const isJoinPointInvalid = async ({
  configFiles,
  filename,
  fileSystem,
  appRoot,
  joinPointPath,
  directory
}: ConfigFileParams & { filename: string; joinPointPath: string }) => {
  await ensureConfigFile({ configFiles, fileSystem, directory, appRoot });

  if (configFiles.has(directory)) {
    if (configFiles.get(directory)?.joinPoints.includes(filename) === false) {
      return true;
    }
  }

  if (!(await fileExists(fileSystem, join(appRoot, joinPointPath)))) {
    return true;
  }

  return false;
};

export default isJoinPointInvalid;
