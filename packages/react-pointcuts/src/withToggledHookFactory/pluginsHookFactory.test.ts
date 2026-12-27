import pluginsHookFactory from "./pluginsHookFactory";

describe("pluginsHookFactory", () => {
  let pluginsHook: ReturnType<typeof pluginsHookFactory>;

  describe("when the plugins hook factory is called with no plugins", () => {
    beforeEach(() => {
      pluginsHook = pluginsHookFactory();
    });

    it("should return null", () => {
      expect(pluginsHook).toBeNull();
    });
  });

  describe("when the plugins hook factory is called with an empty array of plugins", () => {
    beforeEach(() => {
      pluginsHook = pluginsHookFactory([]);
    });

    it("should return null", () => {
      expect(pluginsHook).toBeNull();
    });
  });

  describe("when the plugins hook factory is called with plugins", () => {
    const plugins = [
      { onCodeSelected: vi.fn() },
      { onCodeSelected: vi.fn() },
      { onCodeSelected: vi.fn() }
    ];

    beforeEach(() => {
      pluginsHook = pluginsHookFactory(plugins);
    });

    it("should return a function", () => {
      expect(pluginsHook).toEqual(expect.any(Function));
    });

    describe("when the plugins hook is called", () => {
      const args = [Symbol("test-arg1"), Symbol("test-arg2")];

      beforeEach(() => {
        pluginsHook!(...args);
      });

      it("should call each plugin's 'onCodeSelected' method, in the given order, with the arguments supplied to the returned hook", () => {
        let lastPlugin: (typeof plugins)[number] | undefined;
        plugins.forEach((plugin) => {
          expect(plugin.onCodeSelected).toHaveBeenCalledWith(...args);
          if (lastPlugin) {
            // oxlint-disable-next-line vitest/no-conditional-expect
            expect(plugin.onCodeSelected).toHaveBeenCalledAfter(
              lastPlugin.onCodeSelected
            );
          }
          lastPlugin = plugin;
        });
      });
    });
  });
});
