/**
 * A store for features, held in a React context that is serialized by the server.
 * @module @web-toggle-point/features/storeFactories/ssrBackedReactContextFeaturesStoreFactory
 */
import { withJsonIsomorphism } from "@web-toggle-point/ssr";
import type { ReactNode } from "react";
import reactContextFeaturesStoreFactory from "./reactContextFeaturesStoreFactory";
import type {
  SsrBackedContextFeaturesStore,
  SsrBackedFeaturesProviderProps,
  SsrBackedFeaturesStoreFactoryOptions
} from "../reactTypes";
import type { DefaultFeatures } from "../types";

interface ToggleTypeProps {
  children?: ReactNode;
  [toggleType: string]: unknown;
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
}: SsrBackedFeaturesStoreFactoryOptions): SsrBackedContextFeaturesStore<TFeatures> => {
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
      return ({
        children,
        value
      }: SsrBackedFeaturesProviderProps<TFeatures>) => (
        <SSRBackedFeaturesProvider {...{ [toggleType]: value }}>
          {children}
        </SSRBackedFeaturesProvider>
      );
    },
    ...rest
  };
};

export default ssrBackedReactContextFeaturesStoreFactory;
