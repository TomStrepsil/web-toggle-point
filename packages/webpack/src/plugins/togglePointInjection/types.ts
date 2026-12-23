import type { Compilation, InputFileSystem, NormalModule } from "webpack";

export type { ResolveData } from "webpack";

export interface PointCut {
  name: string;
  togglePointModule: string;
  variantGlobs?: string[];
  joinPointResolver?: (variantPath: string) => string;
  toggleHandler?: string;
}

export interface TogglePointInjectionOptions {
  pointCuts: PointCut[];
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
