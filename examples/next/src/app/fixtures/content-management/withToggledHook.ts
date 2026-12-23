"use client";

import { withToggledHookFactory } from "@web-toggle-point/react-pointcuts";
import featuresStore from "./featuresStore";

const { getFeatures } = featuresStore;

const withTogglePoint = withToggledHookFactory({
  getActiveFeatures: getFeatures,
  logError: console.log,
  variantKey: "status"
});

export default withTogglePoint;
