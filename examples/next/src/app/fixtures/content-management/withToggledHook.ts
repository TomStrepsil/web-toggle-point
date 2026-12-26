"use client";

import { withToggledHookFactory } from "@web-toggle-point/react-pointcuts";
import featuresStore from "./featuresStore";

const { getFeatures } = featuresStore;

const withTogglePoint = withToggledHookFactory({
  getActiveFeatures: getFeatures,
  variantKey: "status"
});

export default withTogglePoint;
