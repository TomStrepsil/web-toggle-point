import { useContext, createContext } from "react";
import type {
  ContextFeaturesStore,
  DefaultFeatures,
  FeaturesProviderProps,
  FeaturesStore,
  FeaturesStoreFactoryOptions
} from "../types";

/**
 * A factory function used to create a store for features, held in a {@link https://reactjs.org/docs/context.html|React context}.
 * A thin wrapper around a context, used as an extension point for future plugins.
 * @memberof module:web-toggle-point-features
 * @implements module:web-toggle-point-features.FeaturesStoreFactory
 * @param {object} params parameters.
 * @param {string} params.name The name of type of toggle in the store, used for debugging and the display name of the react context provider.
 * @returns {module:web-toggle-point-features.reactContextFeaturesStore} A store for features, held within a {@link https://reactjs.org/docs/context.html|React context}.
 */
const reactContextFeaturesStoreFactory = <TFeatures = DefaultFeatures,>({
  toggleType
}: FeaturesStoreFactoryOptions): FeaturesStore<TFeatures> &
  ContextFeaturesStore<TFeatures> => {
  const context = createContext<TFeatures>(undefined as TFeatures);

  /**
   * @name reactContextFeaturesStore
   * @memberof module:web-toggle-point-features
   * @implements module:web-toggle-point-features.FeaturesStore
   * @implements module:web-toggle-point-features.ContextFeaturesStore
   */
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
    getFeatures: useContext.bind<undefined, [typeof context], [], TFeatures>(
      undefined,
      context
    )
  };
};

export default reactContextFeaturesStoreFactory;
