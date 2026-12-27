import type { ActiveFeatures, FeaturesMap, MatchedFeatures } from "../types";

const getMatchedFeatures = <TCode>({
  activeFeatures,
  featuresMap
}: {
  activeFeatures: ActiveFeatures;
  featuresMap: FeaturesMap<TCode>;
}): MatchedFeatures => {
  const matchedFeatures = Object.entries(activeFeatures || {}).filter(([key]) =>
    featuresMap.has(key)
  );

  return matchedFeatures;
};

export default getMatchedFeatures;
