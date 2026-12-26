import { useMemo, forwardRef } from "react";
import type { ComponentProps } from "react";
import getComponent from "./getComponent";
import useCodeMatches from "../useCodeMatches";
import getHooksFromPlugins from "../getHooksFromPlugins";
import type {
  AnyComponent,
  FeaturesMap,
  ModuleNamespace,
  PointCutFactoryOptions
} from "../types";

/**
 * Create a toggle point for React components.
 *
 * The result is a [higher-order component](https://legacy.reactjs.org/docs/higher-order-components.html) that swaps a base component for one of its variants, based on the active features. If a variant throws an error when rendering, the base component is rendered instead.
 * @param options - How to get the active features, and any plugins.
 * @returns A toggle point, to export from the `togglePointModule` of a point cut.
 * @example
 * ```ts
 * import { withTogglePointFactory } from "@web-toggle-point/react-pointcuts";
 * import { getFeatures } from "./featuresStore";
 *
 * export default withTogglePointFactory({
 *   getActiveFeatures: getFeatures,
 *   plugins: [
 *     {
 *       name: "activation",
 *       onCodeSelected: ({ matchedFeatures }) => {
 *         console.log("matched", matchedFeatures);
 *       }
 *     },
 *     { onVariantError: console.error }
 *   ]
 * });
 * ```
 */
const withTogglePointFactory = ({
  getActiveFeatures,
  variantKey = "bucket",
  plugins
}: PointCutFactoryOptions) => {
  const codeSelectionPlugins = getHooksFromPlugins(plugins, "onCodeSelected");
  const variantErrorPlugins = getHooksFromPlugins(plugins, "onVariantError");

  const withTogglePoint = <TComponent extends AnyComponent>(
    controlModule: ModuleNamespace<TComponent>,
    featuresMap: FeaturesMap<AnyComponent>
  ) => {
    const { default: control }: ModuleNamespace<AnyComponent> = controlModule;
    const WithTogglePoint = forwardRef<unknown, ComponentProps<TComponent>>(
      (props, ref) => {
        const activeFeatures = getActiveFeatures();
        const { matchedFeatures, matchedVariant } = useCodeMatches({
          featuresMap,
          variantKey,
          activeFeatures
        });

        const Component = useMemo(
          () =>
            getComponent({
              matchedFeatures,
              matchedVariant,
              control,
              codeSelectionPlugins,
              variantErrorPlugins
            }),
          [matchedFeatures, matchedVariant]
        );

        return <Component {...props} ref={ref} />;
      }
    );

    WithTogglePoint.displayName = `withTogglePoint(${
      control.displayName || control.name || "Component"
    })`;

    return WithTogglePoint;
  };

  return withTogglePoint;
};

export default withTogglePointFactory;
