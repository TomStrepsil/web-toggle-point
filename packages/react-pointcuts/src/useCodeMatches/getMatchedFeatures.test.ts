import getMatchedFeatures from "./getMatchedFeatures";
import type { FeaturesMap } from "../types";

describe("getMatchedFeatures", () => {
  let result: ReturnType<typeof getMatchedFeatures>;

  const feature1 = "test-feature-1";
  const feature2 = "test-feature-2";
  const featuresMap: FeaturesMap<unknown> = new Map([
    [feature1, new Map()],
    [feature2, new Map()]
  ]);

  describe("when there are active features", () => {
    const activeFeatures = {
      [feature1]: Symbol("test-decision-outcome-1"),
      "test-unrelated-optimizely-feature": Symbol("test-decision-outcome-2"),
      [feature2]: Symbol("test-decision-outcome-3")
    };
    const expectation = [
      [feature1, activeFeatures[feature1]],
      [feature2, activeFeatures[feature2]]
    ];

    beforeEach(() => {
      result = getMatchedFeatures({ activeFeatures, featuresMap });
    });

    it("should return those features that are in the features map", () => {
      expect(result).toEqual(expectation);
    });
  });

  describe.each([null, undefined])(
    "when an active feature has a value of %s",
    (value) => {
      const activeFeatures = {
        [feature1]: value,
        [feature2]: Symbol("test-decision-outcome")
      };

      beforeEach(() => {
        result = getMatchedFeatures({ activeFeatures, featuresMap });
      });

      it("should only return the other features that are in the features map", () => {
        expect(result).toEqual([[feature2, activeFeatures[feature2]]]);
      });
    }
  );

  describe("when there are no active features", () => {
    beforeEach(() => {
      result = getMatchedFeatures({ activeFeatures: {}, featuresMap });
    });

    it("should return no matches", () => {
      expect(result).toEqual([]);
    });
  });

  describe("when active features could not be gleaned", () => {
    beforeEach(() => {
      result = getMatchedFeatures({ activeFeatures: null, featuresMap });
    });

    it("should return no matches", () => {
      expect(result).toEqual([]);
    });
  });
});
