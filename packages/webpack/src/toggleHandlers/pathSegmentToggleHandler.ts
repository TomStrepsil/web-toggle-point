/**
 * The default toggle handler, for variants stored in folders named by feature, then by variant.
 * @module @web-toggle-point/webpack/pathSegmentToggleHandler
 */

/**
 * Variant modules, held in a tree keyed by each segment of their path.
 * @typeParam TModule - The type of the variant modules.
 */
export type FeaturesTree<TModule> = Map<
  string,
  TModule | FeaturesTree<TModule>
>;

const buildTree = <TModule>(
  map: FeaturesTree<TModule> = new Map(),
  parts: string[],
  value: TModule
): FeaturesTree<TModule> => {
  const [part, ...rest] = parts;
  if (rest.length) {
    map.set(
      part,
      buildTree(map.get(part) as FeaturesTree<TModule>, rest, value)
    );
  } else {
    map.set(part, value);
  }
  return map;
};

/**
 * Options passed to a toggle handler by the webpack plugin.
 * @typeParam TModule - The type of the join point and variant modules.
 * @typeParam TToggled - The type of the toggled code.
 */
export interface ToggleHandlerOptions<TModule, TToggled> {
  /**
   * Chooses between the join point and its variants, at runtime.
   *
   * Can accept a narrower type of map than a {@link FeaturesTree}, when the depth of the variant folders is known.
   */
  togglePoint: (
    joinPoint: TModule,
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- the depth of the tree depends on the variant folders, so toggle points describe the map they need */
    featuresMap: FeaturesTree<any>
  ) => TToggled;
  /**
   * The join point (base) module.
   */
  joinPoint: TModule;
  /**
   * The variant modules, keyed by their path relative to the join point.
   */
  variantPathMap: Map<string, TModule>;
}

/**
 * Convert variants into a tree of maps, then pass them to a toggle point.
 *
 * The first folder of the path of each variant is ignored, along with its filename. For example, `./__variants__/feature-1/variant-1/module.js` is held as `variant-1`, within a map held as `feature-1`.
 * @typeParam TModule - The type of the join point and variant modules.
 * @typeParam TToggled - The type of the toggled code.
 * @param options - The toggle point, and the modules to choose between.
 * @returns The outcome of the toggle point.
 */
const pathSegmentToggleHandler = <TModule, TToggled>({
  togglePoint,
  joinPoint,
  variantPathMap
}: ToggleHandlerOptions<TModule, TToggled>): TToggled => {
  let featuresMap: FeaturesTree<TModule> | undefined;
  for (const [key, value] of variantPathMap) {
    const parts = key.split("/").slice(0, -1).slice(2);
    featuresMap = buildTree(featuresMap, parts, value);
  }
  return togglePoint(joinPoint, featuresMap!);
};

export default pathSegmentToggleHandler;
