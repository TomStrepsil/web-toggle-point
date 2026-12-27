import { PLUGIN_NAME } from "../constants";
import { sep, posix } from "path";
import { promisify } from "util";
import handleJoinPointMatch from "./handleJoinPointMatch";
import type { Compilation } from "webpack";
import type {
  JoinPointFiles,
  NormalModuleFactory,
  ResolveData
} from "../types";
const { relative } = posix;

type EnhancedResolve = (
  context: object,
  path: string,
  request: string,
  resolveContext: object
) => Promise<string | false | undefined>;

const matchJoinPointIfResolved = async ({
  enhancedResolve,
  resolveData,
  appRoot,
  joinPointFiles,
  compilation
}: {
  enhancedResolve: EnhancedResolve;
  resolveData: ResolveData;
  appRoot: string;
  joinPointFiles: JoinPointFiles;
  compilation: Compilation;
}) => {
  let resolved;
  try {
    resolved = await enhancedResolve(
      {},
      resolveData.context,
      resolveData.request,
      {}
    );
  } catch {
    return;
  }

  if (!resolved) {
    return;
  }

  const resource = `/${relative(appRoot, resolved.replaceAll(sep, posix.sep))}`;
  if (joinPointFiles.has(resource)) {
    handleJoinPointMatch({
      resource,
      compilation,
      resolveData
    });
  }
};

const resolveJoinPoints = ({
  compilation,
  appRoot,
  normalModuleFactory,
  joinPointFiles
}: {
  compilation: Compilation;
  appRoot: string;
  normalModuleFactory: NormalModuleFactory;
  joinPointFiles: JoinPointFiles;
}) => {
  const resolver = compilation.resolverFactory.get("normal", {
    dependencyType: "esm"
  });
  const enhancedResolve = promisify(
    resolver.resolve.bind(resolver)
  ) as unknown as EnhancedResolve;

  normalModuleFactory.hooks.beforeResolve.tapPromise(
    PLUGIN_NAME,
    async (resolveData) => {
      if (
        !joinPointFiles.size ||
        !resolveData.context.replaceAll(sep, posix.sep).startsWith(appRoot)
      ) {
        return;
      }

      await matchJoinPointIfResolved({
        appRoot,
        joinPointFiles,
        enhancedResolve,
        resolveData,
        compilation
      });
    }
  );
};

export default resolveJoinPoints;
