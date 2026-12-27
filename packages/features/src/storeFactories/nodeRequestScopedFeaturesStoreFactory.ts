/**
 * A store for features, held for the duration of a request in Node.
 * @module @web-toggle-point/features/storeFactories/nodeRequestScopedFeaturesStoreFactory
 */
import { AsyncLocalStorage } from "async_hooks";
import type {
  DefaultFeatures,
  FeaturesStoreFactoryOptions,
  RequestScopedFeaturesStore
} from "../types";

const globalSingleton: unique symbol = Symbol.for(
  "web-toggle-point-features.node-request-scoped-features-store"
);

const realm = globalThis as unknown as {
  [globalSingleton]: Record<string, unknown>;
};

/**
 * Create a store for features, held in a request-scoped global value.
 *
 * Should only be used server-side, for anything user or request specific. A thin wrapper around [`AsyncLocalStorage`](https://nodejs.org/api/async_context.html#class-asynclocalstorage).
 *
 * The `toggleType` should be unique, since calls that share one return the same store, throughout a [realm](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#realms). This supports runtimes that compile an application more than once, such as Next.js.
 *
 * `getFeatures` throws an error if called outside of a request.
 * @typeParam TFeatures - The type of the feature toggle state.
 * @param options - The type of toggle to store.
 * @returns A store for features, scoped to the current request.
 * @example
 * ```ts
 * import express from "express";
 * import nodeRequestScopedFeaturesStoreFactory from "@web-toggle-point/features/storeFactories/nodeRequestScopedFeaturesStoreFactory";
 *
 * const featuresStore = nodeRequestScopedFeaturesStoreFactory({ toggleType: "experiments" });
 *
 * const app = express();
 * app.use((request, response, next) => {
 *   const value = JSON.parse(request.headers.experiments ?? "{}");
 *   featuresStore.setValue({ value, scopeCallBack: next });
 * });
 * ```
 */
const nodeRequestScopedFeaturesStoreFactory = <TFeatures = DefaultFeatures>({
  toggleType
}: FeaturesStoreFactoryOptions): RequestScopedFeaturesStore<TFeatures> => {
  if (!Object.getOwnPropertySymbols(globalThis).includes(globalSingleton)) {
    realm[globalSingleton] = {};
  }
  if (!realm[globalSingleton][toggleType]) {
    const store = new AsyncLocalStorage<TFeatures>();
    realm[globalSingleton][toggleType] = {
      setValue: ({ value, scopeCallBack }) => {
        store.run(value, scopeCallBack);
      },
      getFeatures: () => {
        const features = store.getStore();
        if (features === undefined) {
          throw Error("Called outside of request context");
        }
        return features;
      }
    } satisfies RequestScopedFeaturesStore<TFeatures>;
  }
  return realm[globalSingleton][
    toggleType
  ] as RequestScopedFeaturesStore<TFeatures>;
};

export default nodeRequestScopedFeaturesStoreFactory;
