/**
 * Types shared by the store factories.
 * @module @web-toggle-point/features/types
 */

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
   * Get the current feature toggle state, or `undefined` if there is none.
   *
   * To toggle React components or hooks, pass this as the `getActiveFeatures` option of {@link "@web-toggle-point/react-pointcuts".withTogglePointFactory | withTogglePointFactory} or {@link "@web-toggle-point/react-pointcuts".withToggledHookFactory | withToggledHookFactory}.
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
   * Throws an error if called outside of a request.
   */
  getFeatures: () => TFeatures;
}
