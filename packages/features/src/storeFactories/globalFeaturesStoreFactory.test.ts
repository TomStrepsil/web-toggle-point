import globalFeaturesStoreFactory from "./globalFeaturesStoreFactory";

describe("globalFeaturesStoreFactory", () => {
  const toggleType = "test-toggle-type";
  let featuresStoreFactory: ReturnType<typeof globalFeaturesStoreFactory>;

  beforeEach(() => {
    featuresStoreFactory = globalFeaturesStoreFactory({ toggleType });
  });

  describe("when setting a value", () => {
    const value = Symbol("test-value");

    beforeEach(() => {
      featuresStoreFactory.setValue({ value });
    });

    it("should store the value for later retrieval", () => {
      expect(featuresStoreFactory.getFeatures()).toBe(value);
    });

    describe("when setting a different value", () => {
      const differentValue = Symbol("different-value");

      beforeEach(() => {
        featuresStoreFactory.setValue({ value: differentValue });
      });

      it("should store the new value for later retrieval", () => {
        expect(featuresStoreFactory.getFeatures()).toBe(differentValue);
      });
    });

    describe("when constructing a new store", () => {
      let newFeaturesStoreFactory: ReturnType<
        typeof globalFeaturesStoreFactory
      >;

      beforeEach(() => {
        newFeaturesStoreFactory = globalFeaturesStoreFactory({ toggleType });
      });

      it("should not share the value with the new store", () => {
        expect(newFeaturesStoreFactory.getFeatures()).toBeUndefined();
      });

      it("should still have the original value in the first store", () => {
        expect(featuresStoreFactory.getFeatures()).toBe(value);
      });
    });
  });

  describe("when symbols are not supported as WeakMap keys", () => {
    const value = Symbol("test-value");

    beforeEach(() => {
      const { set } = WeakMap.prototype;
      vi.spyOn(WeakMap.prototype, "set").mockImplementation(function (
        this: WeakMap<WeakKey, unknown>,
        key,
        ...rest
      ) {
        if (typeof key === "symbol") {
          throw new TypeError("Invalid value used as weak map key");
        }
        return set.call(this, key, ...rest);
      });
      featuresStoreFactory.setValue({ value });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("should store the value for later retrieval", () => {
      expect(featuresStoreFactory.getFeatures()).toBe(value);
    });
  });
});
