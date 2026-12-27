import type { ComponentType, ReactNode } from "react";
import reactContextFeaturesStoreFactory from "./reactContextFeaturesStoreFactory";
import { render, screen } from "@testing-library/react";

describe("reactContextFeaturesStoreFactory", () => {
  const toggleType = "test-toggle-type";
  let reactContextStore: ReturnType<typeof reactContextFeaturesStoreFactory>;

  beforeEach(() => {
    reactContextStore = reactContextFeaturesStoreFactory({ toggleType });
  });

  describe("when creating a provider", () => {
    let Provider: ReturnType<typeof reactContextStore.providerFactory>,
      getFeaturesResult: unknown;
    const testId = "test-id";
    const value = { [Symbol("test-key")]: Symbol("test-value") };
    const Test = () => {
      getFeaturesResult = reactContextStore.getFeatures();
      return <div data-testid={testId} />;
    };

    beforeEach(() => {
      Provider = reactContextStore.providerFactory();
      render(
        <Provider value={value}>
          <Test />
        </Provider>
      );
    });

    it("should set an appropriate display name for the provider, based on the provided toggleType", () => {
      expect(Provider.displayName).toBe(
        `${toggleType[0].toUpperCase() + toggleType.slice(1)}ToggleProvider`
      );
    });

    it("should return a defined value, so that the DOM will be reconciled", () => {
      expect(screen.getByTestId(testId)).toBeInTheDocument();
    });

    it("should provide the features to children of the provider, via the getFeatures method", () => {
      expect(getFeaturesResult).toBe(value);
    });
  });

  describe("when given a type for the features", () => {
    interface TestFeatures {
      feature: { bucket: string };
    }

    it("should need a value of that type for the provider", () => {
      const { providerFactory } =
        reactContextFeaturesStoreFactory<TestFeatures>({ toggleType });

      expectTypeOf(providerFactory).returns.toEqualTypeOf<
        ComponentType<{ children?: ReactNode; value: TestFeatures }>
      >();
    });
  });
});
