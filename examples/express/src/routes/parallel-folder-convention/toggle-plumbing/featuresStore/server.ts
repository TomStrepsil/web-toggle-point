import featuresStoreFactory from "@web-toggle-point/features/storeFactories/nodeRequestScopedFeaturesStoreFactory";
const { setValue, getFeatures } = featuresStoreFactory({
  toggleType: "version"
});

export { getFeatures, setValue };
export const useFeatures = () => ({ feature: getFeatures() });
