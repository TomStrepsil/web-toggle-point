import { posix } from "path";
import fastGlob from "fast-glob";
import type { Options } from "fast-glob";
import type { FileSystem } from "../types";
const { relative, join } = posix;

const getVariantPaths = async ({
  variantGlobs,
  appRoot,
  fileSystem
}: {
  variantGlobs: string[];
  appRoot: string;
  fileSystem: FileSystem;
}) => {
  const variantPaths = new Set<string>();
  for await (const glob of variantGlobs) {
    const results = await fastGlob.glob(join(appRoot, glob), {
      objectMode: true,
      fs: fileSystem as unknown as Options["fs"]
    });
    for (const { path } of results) {
      variantPaths.add(`/${relative(appRoot, path)}`);
    }
  }
  return variantPaths;
};

export default getVariantPaths;
