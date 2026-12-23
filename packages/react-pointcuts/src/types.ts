import type { ComponentType } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any -- toggled code, and the features driving it, are application-defined */
export type AnyComponent = ComponentType<any>;
export type AnyHook = (...args: any[]) => any;
export type ActiveFeatures = Record<string, any> | null | undefined;
export type MatchedFeatures = [feature: string, value: any][];
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface ModuleNamespace<TCode> {
  default: TCode;
}

export type FeaturesMap<TCode> = Map<
  string,
  Map<string, ModuleNamespace<TCode>>
>;

export interface MatchedVariant<TCode> {
  codeRequest: ModuleNamespace<TCode>;
  variables: Record<string, unknown>;
}

export interface CodeMatches<TCode> {
  matchedFeatures: MatchedFeatures;
  matchedVariant: MatchedVariant<TCode> | null;
}

export type OnVariantError = (error: Error) => void;

/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- receives code selection details for components, but the arguments of the hook for hooks */
export type OnCodeSelected = (...args: any[]) => void;

export interface Plugin {
  name?: string;
  onCodeSelected?: OnCodeSelected;
  onVariantError?: OnVariantError;
}

export type PluginWith<THook extends keyof Plugin> = Plugin &
  Required<Pick<Plugin, THook>>;

export interface PointCutFactoryOptions {
  getActiveFeatures: () => ActiveFeatures;
  variantKey?: string;
  plugins?: Plugin[];
}
