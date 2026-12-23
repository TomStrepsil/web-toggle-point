"use client";

import featuresStoreFactory from "@web-toggle-point/features/storeFactories/reactContextFeaturesStoreFactory";

const reactContextStore = featuresStoreFactory({
  toggleType: "experiments"
});

export default reactContextStore;
