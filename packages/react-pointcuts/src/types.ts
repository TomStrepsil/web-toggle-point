import type { ComponentType } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any -- toggled code, and the features driving it, are application-defined */
/**
 * A React component, with any props.
 */
export type AnyComponent = ComponentType<any>;

/**
 * A React hook, or any other function that is called following [the rules of hooks](https://react.dev/reference/rules/rules-of-hooks).
 */
export type AnyHook = (...args: any[]) => any;

/**
 * A toggled hook, which can be called in the same ways as its base hook.
 *
 * Any properties of the base hook are omitted, since they are not copied. If it has some, only the last of its overloads is kept, without any type parameters.
 * @typeParam THook - The type of the base hook.
 */
export type ToggledHook<THook extends AnyHook> = [keyof THook] extends [never]
  ? THook
  : (...args: Parameters<THook>) => ReturnType<THook>;

/**
 * Feature toggle state, keyed by feature.
 *
 * The value of each feature should have a member that identifies the variant, named by {@link PointCutFactoryOptions.variantKey}.
 */
export type ActiveFeatures = Record<string, any> | null | undefined;

/**
 * The active features that have at least one variant for a join point, as pairs of feature name and value.
 */
export type MatchedFeatures = [feature: string, value: any][];
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * A [module namespace object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import#module_namespace_object), for a module with toggled code as its default export.
 * @typeParam TCode - The type of the default export.
 */
export interface ModuleNamespace<TCode> {
  /**
   * The default export of the module.
   */
  default: TCode;
}

/**
 * The variants of a join point, keyed by feature, then by variant.
 * @typeParam TCode - The type of the default export of each variant.
 */
export type FeaturesMap<TCode> = Map<
  string,
  Map<string, ModuleNamespace<TCode>>
>;

export interface MatchedVariant<TCode> {
  codeRequest: ModuleNamespace<TCode>;
  variables: Record<string, unknown>;
}

export interface CodeMatches<TCode> {
  matchedFeatures: MatchedFeatures;
  matchedVariant: MatchedVariant<TCode> | null;
}

export type OnVariantError = (error: Error) => void;

/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- receives code selection details for components, but the arguments of the hook for hooks */
export type OnCodeSelected = (...args: any[]) => void;

/**
 * Adds side-effects to a toggle point, such as logging.
 */
export interface Plugin {
  /**
   * The name of the plugin, used in the display name of the [higher-order component](https://legacy.reactjs.org/docs/higher-order-components.html) it adds.
   */
  name?: string;
  /**
   * Called as a hook, whenever the toggled code runs.
   *
   * For components, it receives an object with the {@link MatchedFeatures | matched features} and the matched variant. For hooks, it receives the arguments of the hook.
   */
  onCodeSelected?: (...args: any[]) => void; // eslint-disable-line @typescript-eslint/no-explicit-any -- see OnCodeSelected
  /**
   * Called when a variant component throws an error that can be caught by an [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary). The base component is then rendered instead.
   *
   * Not called for hooks.
   */
  onVariantError?: (error: Error) => void;
}

export type PluginWith<THook extends keyof Plugin> = Plugin &
  Required<Pick<Plugin, THook>>;

/**
 * Options accepted by {@link withTogglePointFactory} and {@link withToggledHookFactory}.
 */
export interface PointCutFactoryOptions {
  /**
   * Get the current feature toggle state. Called as a hook, whenever the toggled code runs.
   *
   * Can be the `getFeatures` method of a store from the `@web-toggle-point/features` package.
   */
  getActiveFeatures: () => ActiveFeatures;
  /**
   * The member of the value of each feature that identifies the variant. Any others are passed to a variant component as props.
   * @defaultValue `"bucket"`
   */
  variantKey?: string;
  /**
   * Plugins to call when toggling.
   */
  plugins?: Plugin[];
}
