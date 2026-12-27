/**
 * Types shared by the store factories.
 * @module @web-toggle-point/features/types
 */
import type { ComponentType, ReactNode } from "react";

/**
 * Feature toggle state, keyed by feature. Used unless a store factory is given a more specific type argument.
 */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- features are application-defined, so are untyped unless a store is given a type argument */
export type DefaultFeatures = Record<string, any>;

/**
 * Options accepted by every store factory.
 */
export interface FeaturesStoreFactoryOptions {
  /**
   * The type of toggle in the store, e.g. `"experiments"`.
   */
  toggleType: string;
}

/**
 * A store of feature toggle state.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface FeaturesStore<TFeatures = DefaultFeatures> {
  /**
   * Get the current feature toggle state.
   *
   * Designed to be passed as the `getActiveFeatures` option of {@link "@web-toggle-point/react-pointcuts".withTogglePointFactory | withTogglePointFactory} or {@link "@web-toggle-point/react-pointcuts".withToggledHookFactory | withToggledHookFactory}.
   * For stores backed by a [React context](https://react.dev/learn/passing-data-deeply-with-context), it must be called following [the rules of hooks](https://react.dev/reference/rules/rules-of-hooks).
   *
   * Returns `undefined` if no state has been set, or if called outside of the context provider.
   */
  getFeatures: () => TFeatures | undefined;
}

/**
 * A store that holds a single value.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface SingletonFeaturesStore<TFeatures = DefaultFeatures>
  extends FeaturesStore<TFeatures> {
  /**
   * Set the current feature toggle state.
   */
  setValue: (params: {
    /**
     * The feature toggle state to store.
     */
    value: TFeatures;
  }) => void;
}

/**
 * A store that holds a value for the duration of a request.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface RequestScopedFeaturesStore<TFeatures = DefaultFeatures>
  extends FeaturesStore<TFeatures> {
  /**
   * Set the feature toggle state for everything called by `scopeCallBack`.
   */
  setValue: (params: {
    /**
     * The feature toggle state to store.
     */
    value: TFeatures;
    /**
     * Called immediately. Only code within its call stack, including anything asynchronous, can read the value.
     */
    scopeCallBack: () => unknown;
  }) => void;
  /**
   * Get the feature toggle state of the current request.
   *
   * Designed to be passed as the `getActiveFeatures` option of {@link "@web-toggle-point/react-pointcuts".withTogglePointFactory | withTogglePointFactory} or {@link "@web-toggle-point/react-pointcuts".withToggledHookFactory | withToggledHookFactory}.
   *
   * Throws an error if called outside of a request.
   */
  getFeatures: () => TFeatures;
}

/**
 * Props of the provider component created by a {@link ContextFeaturesStore}.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface FeaturesProviderProps<TFeatures = DefaultFeatures> {
  /**
   * The part of the application that contains toggled code.
   */
  children?: ReactNode;
  /**
   * The feature toggle state to provide.
   */
  value: TFeatures;
}

/**
 * A store that holds a value in a [React context](https://react.dev/learn/passing-data-deeply-with-context).
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface ContextFeaturesStore<TFeatures = DefaultFeatures>
  extends FeaturesStore<TFeatures> {
  /**
   * Create a context provider that sets the feature toggle state for the components within it.
   */
  providerFactory: () => ComponentType<FeaturesProviderProps<TFeatures>>;
}
