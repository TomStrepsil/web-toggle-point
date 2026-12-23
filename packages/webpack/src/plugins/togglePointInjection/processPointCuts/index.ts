import processVariantFiles from "./processVariantFiles/index.js";
import getVariantPaths from "./getVariantPaths.js";
import type {
  ConfigFiles,
  FileSystem,
  JoinPointFiles,
  ResolvedOptions
} from "../types.js";

const processPointCuts = async ({
  appRoot,
  fileSystem,
  options: { pointCuts }
}: {
  appRoot: string;
  fileSystem: FileSystem;
  options: Pick<ResolvedOptions, "pointCuts">;
}) => {
  const joinPointFiles: JoinPointFiles = new Map();
  const configFiles: ConfigFiles = new Map();
  const warnings: string[] = [];
  for await (const pointCut of pointCuts.values()) {
    const { variantGlobs } = pointCut;

    const variantPaths = await getVariantPaths({
      variantGlobs,
      appRoot,
      fileSystem
    });

    await processVariantFiles({
      variantPaths,
      joinPointFiles,
      pointCut,
      warnings,
      configFiles,
      fileSystem,
      appRoot
    });
  }

  return { warnings, joinPointFiles };
};

export default processPointCuts;
