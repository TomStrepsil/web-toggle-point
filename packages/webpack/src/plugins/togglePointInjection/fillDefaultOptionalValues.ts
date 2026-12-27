import { posix, basename } from "path";
import webpack from "webpack";
import type {
  PointCut,
  ResolvedOptions,
  ResolvedPointCut,
  TogglePointInjectionOptions
} from "./types.js";

const fillDefaultPointcutValues = (pointCut: PointCut): ResolvedPointCut => {
  const {
    variantGlobs = ["./**/__variants__/*/*/!(*.test).{js,jsx,ts,tsx}"],
    joinPointResolver = (variantPath) =>
      posix.resolve(variantPath, ...Array(4).fill(".."), basename(variantPath)),
    toggleHandler = "@web-toggle-point/webpack/pathSegmentToggleHandler"
  } = pointCut;
  return {
    ...pointCut,
    variantGlobs,
    joinPointResolver,
    toggleHandler
  };
};

const fillDefaultOptionalValues = (
  options: TogglePointInjectionOptions
): ResolvedOptions => {
  return {
    webpackNormalModule: webpack.NormalModule,
    ...options,
    pointCuts: options.pointCuts.map(fillDefaultPointcutValues)
  };
};

export default fillDefaultOptionalValues;
