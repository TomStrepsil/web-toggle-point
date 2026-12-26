/**
 * A store for features, held in a React context that is serialized by the server.
 * @module @web-toggle-point/features/storeFactories/ssrBackedReactContextFeaturesStoreFactory
 */
import { withJsonIsomorphism } from "@web-toggle-point/ssr";
import type { LogWarning } from "@web-toggle-point/ssr";
import type { ReactNode } from "react";
import reactContextFeaturesStoreFactory from "./reactContextFeaturesStoreFactory";
import type {
  ContextFeaturesStore,
  DefaultFeatures,
  FeaturesProviderProps,
  FeaturesStoreFactoryOptions
} from "../types";

interface ToggleTypeProps {
  children?: ReactNode;
  [toggleType: string]: unknown;
}

/**
 * Options accepted by {@link ssrBackedReactContextFeaturesStoreFactory}.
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
  logWarning: LogWarning;
}

/**
 * Create a store for features, held in a [React context](https://react.dev/learn/passing-data-deeply-with-context), whose value on the server becomes the initial value in the browser.
 *
 * Behaves like {@link reactContextFeaturesStoreFactory}, using {@link withJsonIsomorphism} to serialize the state into the page.
 * @typeParam TFeatures - The type of the feature toggle state.
 * @param options - The type of toggle to store, and how to serialize it.
 * @returns A store for features, held in a React context.
 * @example
 * ```tsx
 * import ssrBackedReactContextFeaturesStoreFactory from "@web-toggle-point/features/storeFactories/ssrBackedReactContextFeaturesStoreFactory";
 *
 * export const { getFeatures, providerFactory } =
 *   ssrBackedReactContextFeaturesStoreFactory({
 *     namespace: "my-app",
 *     toggleType: "experiments",
 *     logWarning: console.warn
 *   });
 * ```
 */
const ssrBackedReactContextFeaturesStoreFactory = <
  TFeatures = DefaultFeatures,
>({
  namespace = "toggles",
  toggleType,
  logWarning
}: SsrBackedFeaturesStoreFactoryOptions): ContextFeaturesStore<TFeatures> => {
  const { providerFactory, ...rest } =
    reactContextFeaturesStoreFactory<TFeatures>({
      toggleType
    });

  return {
    providerFactory: () => {
      const FeaturesProvider = providerFactory();
      const SSRBackedFeaturesProvider = withJsonIsomorphism(
        ({ children, [toggleType]: value }: ToggleTypeProps) => (
          <FeaturesProvider value={value as TFeatures}>
            {children}
          </FeaturesProvider>
        ),
        logWarning,
        {
          scriptId: `${namespace}_${toggleType}`,
          propName: toggleType
        }
      );
      return ({ children, value }: FeaturesProviderProps<TFeatures>) => (
        <SSRBackedFeaturesProvider {...{ [toggleType]: value }}>
          {children}
        </SSRBackedFeaturesProvider>
      );
    },
    ...rest
  };
};

export default ssrBackedReactContextFeaturesStoreFactory;
