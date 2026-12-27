import nodeRequestScopedFeaturesStoreFactory from "./nodeRequestScopedFeaturesStoreFactory";
import { AsyncLocalStorage } from "async_hooks";

const mockStore = { run: vi.fn(), getStore: vi.fn() };
vi.mock("async_hooks", () => ({
  AsyncLocalStorage: vi.fn(function () {
    return mockStore;
  })
}));

describe("nodeRequestScopedFeaturesStoreFactory", () => {
  const toggleType = "test-toggle-type";
  let requestScopedStore: ReturnType<
    typeof nodeRequestScopedFeaturesStoreFactory
  >;

  beforeEach(() => {
    requestScopedStore = nodeRequestScopedFeaturesStoreFactory({ toggleType });
  });

  it("should create an AsyncLocalStorage store", () => {
    expect(AsyncLocalStorage).toHaveBeenCalled();
  });

  describe("when getting a value outside the scope of a request", () => {
    it("should throw an error", () => {
      expect(() => requestScopedStore.getFeatures()).toThrow(
        "Called outside of request context"
      );
    });
  });

  describe("when setting a value", () => {
    const value = Symbol("test-value");
    const scopeCallBack = vi.fn();

    beforeEach(() => {
      requestScopedStore.setValue({ value, scopeCallBack });
    });

    it("should scope the value to the descendants of the callback, by running it in the local storage", () => {
      expect(mockStore.run).toHaveBeenCalledWith(value, scopeCallBack);
    });

    describe("when getting the features", () => {
      const returnedValue = Symbol("test-value");
      beforeEach(() => {
        mockStore.getStore.mockReturnValue(returnedValue);
      });

      it("should return the value scoped to the current request", () => {
        expect(requestScopedStore.getFeatures()).toEqual(returnedValue);
      });
    });
  });

  describe("when creating a new store with the same toggleType", () => {
    let newRequestScopedStore: ReturnType<
      typeof nodeRequestScopedFeaturesStoreFactory
    >;
    beforeEach(() => {
      newRequestScopedStore = nodeRequestScopedFeaturesStoreFactory({
        toggleType
      });
    });

    it("should return the same store instance", () => {
      expect(newRequestScopedStore).toBe(requestScopedStore);
    });
  });

  describe("when creating a new store with a different toggleType", () => {
    let newRequestScopedStore: ReturnType<
      typeof nodeRequestScopedFeaturesStoreFactory
    >;
    const newToggleType = "new-test-toggle-type";
    beforeEach(() => {
      newRequestScopedStore = nodeRequestScopedFeaturesStoreFactory({
        toggleType: newToggleType
      });
    });

    it("should return a different store instance", () => {
      expect(newRequestScopedStore).not.toBe(requestScopedStore);
    });
  });
});
