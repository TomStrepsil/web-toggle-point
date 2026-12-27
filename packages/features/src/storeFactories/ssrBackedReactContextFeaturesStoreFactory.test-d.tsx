import type { ComponentType, ReactNode } from "react";
import { describe, expectTypeOf, it } from "vitest";
import reactContextFeaturesStoreFactory from "./reactContextFeaturesStoreFactory";
import ssrBackedReactContextFeaturesStoreFactory from "./ssrBackedReactContextFeaturesStoreFactory";

interface TestFeatures {
  feature: { bucket: string };
}

describe("ssrBackedReactContextFeaturesStoreFactory", () => {
  const { providerFactory, getFeatures } =
    ssrBackedReactContextFeaturesStoreFactory<TestFeatures>({
      toggleType: "test",
      logWarning: console.warn
    });

  it("should not need a value for the provider, since the browser reads it from the page", () => {
    const Provider = providerFactory();

    expectTypeOf(Provider).toEqualTypeOf<
      ComponentType<{ children?: ReactNode; value?: TestFeatures }>
    >();
  });

  it("should get features of the type given to the factory", () => {
    expectTypeOf(getFeatures).returns.toEqualTypeOf<TestFeatures | undefined>();
  });
});

describe("reactContextFeaturesStoreFactory", () => {
  it("should need a value for the provider", () => {
    const Provider = reactContextFeaturesStoreFactory<TestFeatures>({
      toggleType: "test"
    }).providerFactory();

    expectTypeOf(Provider).toEqualTypeOf<
      ComponentType<{ children?: ReactNode; value: TestFeatures }>
    >();
  });
});
