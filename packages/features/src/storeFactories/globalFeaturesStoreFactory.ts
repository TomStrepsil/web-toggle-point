/**
 * A store for features, held globally in the application.
 * @module @web-toggle-point/features/storeFactories/globalFeaturesStoreFactory
 */
import type {
  DefaultFeatures,
  FeaturesStoreFactoryOptions,
  SingletonFeaturesStore
} from "../types";

const storeMap = new WeakMap();

/**
 * Create a store for features, held globally in the application.
 *
 * This is a singleton, so should not be used server-side for anything user or request specific. Use {@link "@web-toggle-point/features/storeFactories/nodeRequestScopedFeaturesStoreFactory".nodeRequestScopedFeaturesStoreFactory | nodeRequestScopedFeaturesStoreFactory} instead.
 *
 * Each call creates a new store, even when given the same `toggleType`, which is only used for debugging.
 *
 * `getFeatures` returns `undefined` until `setValue` is called.
 *
 * - If the value is intended to be static, consider [deep freezing](https://github.com/christophehurpeau/deep-freeze-es6) it, to prevent accidental mutation.
 * - For reactive decisions, consider a value that can be subscribed to in a toggle point, such as a [`valtio/vanilla`](https://github.com/pmndrs/valtio) proxy.
 * @typeParam TFeatures - The type of the feature toggle state.
 * @param options - The type of toggle to store.
 * @returns A store for features, held globally in the application.
 * @example
 * ```ts
 * import globalFeaturesStoreFactory from "@web-toggle-point/features/storeFactories/globalFeaturesStoreFactory";
 *
 * const featuresStore = globalFeaturesStoreFactory({ toggleType: "experiments" });
 * featuresStore.setValue({ value: { "my-feature": { bucket: "variant-1" } } });
 *
 * featuresStore.getFeatures(); // { "my-feature": { bucket: "variant-1" } }
 * ```
 */
const globalFeaturesStoreFactory = <TFeatures = DefaultFeatures>({
  toggleType
}: FeaturesStoreFactoryOptions): SingletonFeaturesStore<TFeatures> => {
  const identifier = { toggleType };
  return {
    setValue: ({ value }) => {
      storeMap.set(identifier, value);
    },
    getFeatures: () => storeMap.get(identifier)
  };
};

export default globalFeaturesStoreFactory;
