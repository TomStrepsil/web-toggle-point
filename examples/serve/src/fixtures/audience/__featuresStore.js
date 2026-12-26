import featuresStoreFactory from "@web-toggle-point/features/storeFactories/globalFeaturesStoreFactory";

const featuresStore = featuresStoreFactory({ toggleType: "audience" });

const [, audience] = document.cookie.match(/audience=(.+?)(;|$)/) || [];

featuresStore.setValue({ value: audience });

export default featuresStore;
