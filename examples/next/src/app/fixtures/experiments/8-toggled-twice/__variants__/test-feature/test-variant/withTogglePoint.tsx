"use client";

import { useEffect, useState, type ReactNode } from "react";
import { withTogglePointFactory } from "@web-toggle-point/react-pointcuts";
import { FEATURE_KEY, VARIANT_KEY } from "./constants";

const useActiveFeatures = () => {
  const [state, updateState] = useState<{
    [FEATURE_KEY]: { [VARIANT_KEY]: string; children: ReactNode };
  } | null>(null);
  useEffect(() => {
    const onKeyDown = (event) => {
      event.preventDefault();
      updateState({
        [FEATURE_KEY]: {
          [VARIANT_KEY]: event.key,
          children: <p>pressed: {event.key}</p>
        }
      });
    };
    const onKeyUp = (event) => {
      event.preventDefault();
      updateState(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return state;
};

const withTogglePoint = withTogglePointFactory({
  getActiveFeatures: useActiveFeatures,
  variantKey: VARIANT_KEY
});

export default withTogglePoint;
