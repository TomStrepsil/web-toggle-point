import featuresStoreFactory from "@web-toggle-point/features/storeFactories/globalFeaturesStoreFactory";

const featuresStore = featuresStoreFactory({ toggleType: "language" });

featuresStore.setValue({
  value: navigator.language || document.documentElement.lang
});

export default featuresStore;
