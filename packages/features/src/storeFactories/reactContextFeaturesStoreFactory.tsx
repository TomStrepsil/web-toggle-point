/**
 * A store for features, held in a React context.
 * @module @web-toggle-point/features/storeFactories/reactContextFeaturesStoreFactory
 */
import { useContext, createContext } from "react";
import type {
  ContextFeaturesStore,
  FeaturesProviderProps
} from "../reactTypes";
import type { DefaultFeatures, FeaturesStoreFactoryOptions } from "../types";

/**
 * Create a store for features, held in a [React context](https://react.dev/learn/passing-data-deeply-with-context).
 *
 * The `toggleType` forms the display name of the context provider.
 *
 * `getFeatures` returns `undefined` if called outside of the context provider. It must be called following [the rules of hooks](https://react.dev/reference/rules/rules-of-hooks).
 * @typeParam TFeatures - The type of the feature toggle state.
 * @param options - The type of toggle to store.
 * @returns A store for features, held in a React context.
 * @example
 * ```tsx
 * import reactContextFeaturesStoreFactory from "@web-toggle-point/features/storeFactories/reactContextFeaturesStoreFactory";
 *
 * export const { getFeatures, providerFactory } = reactContextFeaturesStoreFactory({
 *   toggleType: "experiments"
 * });
 * const ExperimentsProvider = providerFactory();
 *
 * export const App = ({ experiments }) => (
 *   <ExperimentsProvider value={experiments}>
 *     <Page />
 *   </ExperimentsProvider>
 * );
 * ```
 */
const reactContextFeaturesStoreFactory = <TFeatures = DefaultFeatures,>({
  toggleType
}: FeaturesStoreFactoryOptions): ContextFeaturesStore<TFeatures> => {
  const context = createContext<TFeatures | undefined>(undefined);

  return {
    providerFactory: () => {
      const Provider = ({
        children,
        value
      }: FeaturesProviderProps<TFeatures>) => (
        <context.Provider value={value}>{children}</context.Provider>
      );
      Provider.displayName = `${toggleType[0].toUpperCase() + toggleType.slice(1)}ToggleProvider`;
      return Provider;
    },
    getFeatures: useContext.bind<
      undefined,
      [typeof context],
      [],
      TFeatures | undefined
    >(undefined, context)
  };
};

export default reactContextFeaturesStoreFactory;
