"use client";

import featuresStoreFactory from "@web-toggle-point/features/storeFactories/reactContextFeaturesStoreFactory";

const reactContextStore = featuresStoreFactory({
  toggleType: "Content Management"
});

export default reactContextStore;
