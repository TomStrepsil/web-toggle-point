import { useMemo } from "react";
import getMatchedVariant from "./getMatchedVariant";
import getMatchedFeatures from "./getMatchedFeatures";
import type { ActiveFeatures, CodeMatches, FeaturesMap } from "../types";

const useCodeMatches = <TCode>({
  activeFeatures,
  variantKey,
  featuresMap
}: {
  activeFeatures: ActiveFeatures;
  variantKey: string;
  featuresMap: FeaturesMap<TCode>;
}): CodeMatches<TCode> => {
  const seriazlizedActiveFeatures = JSON.stringify(activeFeatures);

  const matches = useMemo(() => {
    const matchedFeatures = getMatchedFeatures({
      activeFeatures,
      featuresMap
    });
    const matchedVariant = getMatchedVariant({
      matchedFeatures,
      featuresMap,
      variantKey
    });

    return {
      matchedFeatures,
      matchedVariant
    };
  }, [seriazlizedActiveFeatures]); // oxlint-disable-line react/exhaustive-deps

  return matches;
};

export default useCodeMatches;
