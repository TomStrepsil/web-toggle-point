import featuresStoreFactory from "@web-toggle-point/features/storeFactories/globalFeaturesStoreFactory";

const featuresStore = featuresStoreFactory({ toggleType: "config" });

featuresStore.setValue({ value: new URL(document.URL).pathname.slice(1) });

export default featuresStore;
