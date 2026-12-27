/**
 * Toggle points for [React](https://react.dev/) components and hooks, for use as the `togglePointModule` of a [point cut](https://en.wikipedia.org/wiki/Pointcut).
 * @module @web-toggle-point/react-pointcuts
 */
import withTogglePointFactory from "./withTogglePointFactory";
import withToggledHookFactory from "./withToggledHookFactory";
export { withTogglePointFactory, withToggledHookFactory };
export type {
  ActiveFeatures,
  AnyComponent,
  AnyHook,
  FeaturesMap,
  MatchedFeatures,
  ModuleNamespace,
  Plugin,
  PointCutFactoryOptions,
  ToggledHook
} from "./types";
