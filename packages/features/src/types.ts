import type { ComponentType, ReactNode } from "react";

/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- features are application-defined, so are untyped unless a store is given a type argument */
export type DefaultFeatures = Record<string, any>;

export interface FeaturesStoreFactoryOptions {
  toggleType: string;
}

export interface FeaturesStore<TFeatures = DefaultFeatures> {
  getFeatures: () => TFeatures;
}

export interface SingletonFeaturesStore<TFeatures = DefaultFeatures> {
  setValue: (params: { value: TFeatures }) => void;
}

export interface RequestScopedFeaturesStore<TFeatures = DefaultFeatures> {
  setValue: (params: {
    value: TFeatures;
    scopeCallBack: () => unknown;
  }) => void;
}

export interface FeaturesProviderProps<TFeatures = DefaultFeatures> {
  children?: ReactNode;
  value: TFeatures;
}

export interface ContextFeaturesStore<TFeatures = DefaultFeatures> {
  providerFactory: () => ComponentType<FeaturesProviderProps<TFeatures>>;
}
