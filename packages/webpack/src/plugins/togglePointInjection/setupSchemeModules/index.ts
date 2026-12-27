import { PLUGIN_NAME, POINT_CUTS, JOIN_POINTS, SCHEME } from "../constants.js";
import generateJoinPoint from "./generateJoinPoint/index.js";
import generatePointCut from "./generatePointCut.js";
import type { Compilation } from "webpack";
import type {
  JoinPointFiles,
  NormalModuleFactory,
  PointCut,
  ResolvedOptions
} from "../types.js";

const setupSchemeModules = ({
  NormalModule,
  compilation,
  joinPointFiles,
  pointCuts,
  normalModuleFactory
}: {
  NormalModule: ResolvedOptions["webpackNormalModule"];
  compilation: Compilation;
  joinPointFiles: JoinPointFiles;
  pointCuts: PointCut[];
  normalModuleFactory: NormalModuleFactory;
}) => {
  normalModuleFactory.hooks.resolveForScheme
    .for(SCHEME)
    .tap(PLUGIN_NAME, (resourceData) => {
      resourceData.data.path = resourceData.resource;
      return true;
    });

  NormalModule.getCompilationHooks(compilation)
    .readResource.for(SCHEME)
    .tap(PLUGIN_NAME, (({ resourcePath }) => {
      const [, type, joinPointPath] = resourcePath.split(/:(.*?):(.*)/, 3);
      switch (type) {
        case POINT_CUTS: {
          return generatePointCut({ pointCuts, joinPointPath });
        }
        case JOIN_POINTS: {
          return generateJoinPoint({ joinPointFiles, joinPointPath });
        }
      }
    }) as (loaderContext: { resourcePath: string }) => string);
};

export default setupSchemeModules;
