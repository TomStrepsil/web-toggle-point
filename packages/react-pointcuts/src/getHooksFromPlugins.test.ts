import getHooksFromPlugins from "./getHooksFromPlugins";

describe("getHooksFromPlugins", () => {
  let result: ReturnType<typeof getHooksFromPlugins>;

  describe("when provided some plugins", () => {
    const plugins = [
      { onVariantError: () => {} },
      { onCodeSelected: vi.fn() },
      { onCodeSelected: vi.fn(), onVariantError: () => {} }
    ];

    beforeEach(() => {
      result = getHooksFromPlugins(plugins, "onCodeSelected");
    });

    it("should return all plugins that have a binding to the supplied hook", () => {
      expect(result).toEqual(plugins.slice(1));
    });
  });

  describe("when provided no plugins", () => {
    beforeEach(() => {
      result = getHooksFromPlugins(undefined, "onCodeSelected");
    });

    it("should return an empty array", () => {
      expect(result).toEqual([]);
    });
  });
});
