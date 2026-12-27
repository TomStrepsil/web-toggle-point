import type { Compilation, InputFileSystem, NormalModule } from "webpack";

export type { ResolveData } from "webpack";

/**
 * Links a set of varied modules to the toggle point that chooses between them.
 */
export interface PointCut {
  /**
   * Describes the purpose of the point cut. Shown in logs and developer tools.
   */
  name: string;
  /**
   * The module that has the toggle point as its default export. Either a path from the root of the compilation, or a module that can be resolved from `node_modules`.
   */
  togglePointModule: string;
  /**
   * [Globs](https://en.wikipedia.org/wiki/Glob_(programming)) that match the variant modules, as supported by [fast-glob](https://github.com/mrmlnc/fast-glob).
   * @defaultValue `["./**\/__variants__/*\/*\/!(*.test).{js,jsx,ts,tsx}"]`
   */
  variantGlobs?: string[];
  /**
   * Get the path of the join point (base module) from the path of a variant module. By default, finds a module with the same name, three folders above the variant.
   *
   * Called during the build, so cannot use any runtime context. Paths have posix separators, so use `path.posix` to support Windows.
   */
  joinPointResolver?: (variantPath: string) => string;
  /**
   * The module that has a toggle handler as its default export, given as a [module specifier](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#importing_features_into_your_script). The handler converts the variants into a form suited to the toggle point.
   * @defaultValue `"@web-toggle-point/webpack/pathSegmentToggleHandler"`
   */
  toggleHandler?: string;
}

/**
 * Options accepted by {@link TogglePointInjection}.
 */
export interface TogglePointInjectionOptions {
  /**
   * The point cuts to use. If a module is matched by more than one, the first is used, with a warning.
   */
  pointCuts: PointCut[];
  /**
   * A reference to the `NormalModule` class of webpack. Only needed for [Next.js](https://nextjs.org/), which includes its own copy of webpack.
   * @defaultValue `NormalModule`, from the installed version of webpack
   */
  webpackNormalModule?: typeof NormalModule;
}

export type ResolvedPointCut = Required<PointCut>;

export interface ResolvedOptions {
  pointCuts: ResolvedPointCut[];
  webpackNormalModule: typeof NormalModule;
}

export type VariantPathMap = Map<string, string>;

export interface JoinPointFile {
  pointCut: ResolvedPointCut;
  variantPathMap: VariantPathMap;
}

export type JoinPointFiles = Map<string, JoinPointFile>;

export interface ToggleConfig {
  joinPoints: string[];
}

export type ConfigFiles = Map<string, ToggleConfig | null>;

export type FileSystem = InputFileSystem;

export type NormalModuleFactory = Compilation["params"]["normalModuleFactory"];
