import featuresStoreFactory from "@web-toggle-point/features/storeFactories/nodeRequestScopedFeaturesStoreFactory";

const featuresStore = featuresStoreFactory({ toggleType: "api version" });

export default featuresStore;
