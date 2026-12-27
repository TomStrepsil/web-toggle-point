import type { FeaturesMap, MatchedFeatures, MatchedVariant } from "../types";

const getMatchedVariant = <TCode>({
  matchedFeatures,
  featuresMap,
  variantKey
}: {
  matchedFeatures: MatchedFeatures;
  featuresMap: FeaturesMap<TCode>;
  variantKey: string;
}): MatchedVariant<TCode> | null => {
  for (const [
    feature,
    { [variantKey]: variant, ...variables }
  ] of matchedFeatures) {
    const codeRequest = featuresMap.get(feature)?.get(variant);
    if (codeRequest) {
      return {
        codeRequest,
        variables
      };
    }
  }

  return null;
};

export default getMatchedVariant;
