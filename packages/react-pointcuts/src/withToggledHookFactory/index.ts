import useCodeMatches from "../useCodeMatches";
import pluginsHookFactory from "./pluginsHookFactory";
import getHooksFromPlugins from "../getHooksFromPlugins";
import type {
  AnyHook,
  FeaturesMap,
  ModuleNamespace,
  PointCutFactoryOptions,
  ToggledHook
} from "../types";

/**
 * Create a toggle point for React hooks.
 *
 * The result wraps a base hook, calling one of its variants instead, based on the active features. The wrapped function must be called following [the rules of hooks](https://react.dev/reference/rules/rules-of-hooks), even if the base function is not a hook.
 * @param options - How to get the active features, and any plugins.
 * @returns A toggle point, to export from the `togglePointModule` of a point cut.
 * @example
 * ```ts
 * import { useContext } from "react";
 * import { withToggledHookFactory } from "@web-toggle-point/react-pointcuts";
 * import featuresContext from "./featuresContext";
 *
 * export default withToggledHookFactory({
 *   getActiveFeatures: () => useContext(featuresContext)
 * });
 * ```
 */
const withToggledHookFactory = ({
  getActiveFeatures,
  variantKey = "bucket",
  plugins
}: PointCutFactoryOptions) => {
  const useCodeSelectionPlugins = pluginsHookFactory(
    getHooksFromPlugins(plugins, "onCodeSelected")
  );

  const withToggledHook = <THook extends AnyHook>(
    controlModule: ModuleNamespace<THook>,
    featuresMap: FeaturesMap<THook>
  ): ToggledHook<THook> => {
    const useTogglePoint = (...args: Parameters<THook>): ReturnType<THook> => {
      const activeFeatures = getActiveFeatures();
      const { matchedVariant } = useCodeMatches({
        featuresMap,
        variantKey,
        activeFeatures
      });

      useCodeSelectionPlugins?.(...args);

      const { default: hook } = matchedVariant?.codeRequest ?? controlModule;

      return hook(...args);
    };

    return useTogglePoint as ToggledHook<THook>;
  };

  return withToggledHook;
};

export default withToggledHookFactory;
