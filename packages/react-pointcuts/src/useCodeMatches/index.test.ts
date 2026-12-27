import useCodeMatches from ".";
import { renderHook } from "@testing-library/react";
import getMatchedVariant from "./getMatchedVariant";
import getMatchedFeatures from "./getMatchedFeatures";
import type { RenderHookResult } from "@testing-library/react";
import type { ActiveFeatures, CodeMatches, FeaturesMap } from "../types";

type Params = Parameters<typeof useCodeMatches>[0];
type Rendered = RenderHookResult<CodeMatches<unknown>, Params>;

const mockMatchedVariant = Symbol("test-matched-variant");
vi.mock("./getMatchedVariant", () => ({
  default: vi.fn(() => mockMatchedVariant)
}));
const mockMatchedFeatures = Symbol("test-matched-features");
vi.mock("./getMatchedFeatures", () => ({
  default: vi.fn(() => mockMatchedFeatures)
}));

describe("useCodeMatches", () => {
  let result: Rendered["result"], rerender: Rendered["rerender"];
  const featuresMap: FeaturesMap<unknown> = new Map([
    ["test-feature", new Map()]
  ]);
  const variantKey = "test-variant-key";
  let activeFeatures: ActiveFeatures;

  beforeEach(() => {
    activeFeatures = { ["test-feature"]: "test-value" };
    ({ result, rerender } = renderHook<CodeMatches<unknown>, Params>(
      useCodeMatches,
      {
        initialProps: {
          activeFeatures,
          featuresMap,
          variantKey
        }
      }
    ));
  });

  const makeCommonAssertions = () => {
    it("should return the matched features and matched variant", () => {
      expect(result.current).toEqual({
        matchedFeatures: mockMatchedFeatures,
        matchedVariant: mockMatchedVariant
      });
    });
  };

  const makeNewActiveFeaturesAssertions = () => {
    it("should get the matched features, based on the active features and features map", () => {
      expect(getMatchedFeatures).toHaveBeenCalledWith({
        activeFeatures,
        featuresMap
      });
    });

    it("should get the matched variant, based on the matched features, features map and variant key", () => {
      expect(getMatchedVariant).toHaveBeenCalledWith({
        matchedFeatures: mockMatchedFeatures,
        featuresMap,
        variantKey
      });
    });
  };

  makeCommonAssertions();
  makeNewActiveFeaturesAssertions();

  describe("when the active features change", () => {
    beforeEach(() => {
      vi.clearAllMocks();
      activeFeatures = { ["test-new-feature"]: "test-value" };
      rerender({ featuresMap, activeFeatures, variantKey });
    });

    makeCommonAssertions();
    makeNewActiveFeaturesAssertions();
  });

  describe("when re-rendering without an active features change", () => {
    beforeEach(() => {
      vi.clearAllMocks();
      rerender({ featuresMap, activeFeatures, variantKey });
    });

    makeCommonAssertions();

    it("should not get new matches, to avoid needlessly creating a new variant, which could cause re-renders", () => {
      expect(getMatchedFeatures).not.toHaveBeenCalled();
      expect(getMatchedVariant).not.toHaveBeenCalled();
    });
  });
});
