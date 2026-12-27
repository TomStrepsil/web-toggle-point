/**
 * Types for the store factories that use React.
 * @module @web-toggle-point/features/reactTypes
 */
import type { ComponentType, ReactNode } from "react";
import type {
  DefaultFeatures,
  FeaturesStore,
  FeaturesStoreFactoryOptions
} from "./types";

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

/**
 * Props of the provider component created by a {@link SsrBackedContextFeaturesStore}.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface SsrBackedFeaturesProviderProps<TFeatures = DefaultFeatures> {
  /**
   * The part of the application that contains toggled code.
   */
  children?: ReactNode;
  /**
   * The feature toggle state to provide.
   *
   * Needed on the server. Can be omitted in the browser, where the initial value is read from the page.
   */
  value?: TFeatures;
}

/**
 * A store that holds a value in a [React context](https://react.dev/learn/passing-data-deeply-with-context), whose value on the server becomes the initial value in the browser.
 * @typeParam TFeatures - The type of the feature toggle state.
 */
export interface SsrBackedContextFeaturesStore<TFeatures = DefaultFeatures>
  extends FeaturesStore<TFeatures> {
  /**
   * Create a context provider that sets the feature toggle state for the components within it, and serializes it into the page.
   */
  providerFactory: () => ComponentType<
    SsrBackedFeaturesProviderProps<TFeatures>
  >;
}

/**
 * Options accepted by {@link "@web-toggle-point/features/storeFactories/ssrBackedReactContextFeaturesStoreFactory".ssrBackedReactContextFeaturesStoreFactory | ssrBackedReactContextFeaturesStoreFactory}.
 */
export interface SsrBackedFeaturesStoreFactoryOptions
  extends FeaturesStoreFactoryOptions {
  /**
   * The type of toggle in the store.
   *
   * Used for the display name of the context provider, and as the last part of the `id` of the script that holds the serialized state.
   */
  toggleType: string;
  /**
   * The first part of the `id` of the script that holds the serialized state. Useful for pages with more than one React application.
   * @defaultValue `"toggles"`
   */
  namespace?: string;
  /**
   * Called with a warning when the serialized state is malformed, in case it was modified between the server and the browser.
   */
  logWarning: (message: string) => void;
}
