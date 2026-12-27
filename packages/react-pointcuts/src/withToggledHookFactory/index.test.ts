import withToggledHookFactory from ".";
import getHooksFromPlugins from "../getHooksFromPlugins";
import pluginsHookFactory from "./pluginsHookFactory";
import { renderHook } from "@testing-library/react";
import useCodeMatches from "../useCodeMatches";
import type { AnyHook, CodeMatches, FeaturesMap } from "../types";

const mockMatches: CodeMatches<AnyHook> = {
  matchedFeatures: [["test-feature", Symbol("test-matched-feature")]],
  matchedVariant: null
};
vi.mock("../useCodeMatches", () => ({ default: vi.fn(() => mockMatches) }));
const mockCodeSelectionPlugins = Symbol("test-code-selection-plugins");
vi.mock("../getHooksFromPlugins", () => ({
  default: vi.fn(() => mockCodeSelectionPlugins)
}));
vi.mock("./pluginsHookFactory", () => ({ default: vi.fn() }));

describe("withToggledHookFactory", () => {
  let result: { current: unknown }, toggledHook: AnyHook;

  const mockControlHook = vi.fn();
  const featuresMap: FeaturesMap<AnyHook> = new Map([
    ["test-feature", new Map()]
  ]);
  const mockPlugins = [{ name: "test-plugin1" }, { name: "test-plugin2" }];
  const initialProps = Symbol("test-arg");
  const mockActiveFeatures = {
    "test-feature": Symbol("test-active-feature")
  };
  const getActiveFeatures = vi.fn(() => mockActiveFeatures);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const makeCommonAssertions = (expectedVariantKey: string) => {
    it("should get code selection plugins", () => {
      expect(getHooksFromPlugins).toHaveBeenCalledWith(
        mockPlugins,
        "onCodeSelected"
      );
    });

    it("should create a code selection hook based on the appropriate plugins", () => {
      expect(pluginsHookFactory).toHaveBeenCalledWith(mockCodeSelectionPlugins);
    });

    const makeCommonAssertions = (extraCommonAssertions?: () => void) => {
      const makeCommonAssertions = () => {
        it("should get active features", () => {
          expect(getActiveFeatures).toHaveBeenCalled();
        });

        it("should get code matches", () => {
          expect(useCodeMatches).toHaveBeenCalledWith({
            featuresMap,
            variantKey: expectedVariantKey,
            activeFeatures: mockActiveFeatures
          });
        });

        extraCommonAssertions?.();
      };

      describe("when a variant matches the active features", () => {
        const output = Symbol("test-hook-output");
        const variant = vi.fn(() => output);

        beforeEach(() => {
          mockMatches.matchedVariant = {
            codeRequest: {
              default: variant
            },
            variables: {}
          };
          ({ result } = renderHook(toggledHook, {
            initialProps
          }));
        });

        it("should call and return the output of the matched variant", () => {
          expect(variant).toHaveBeenCalledWith(initialProps);
          expect(result.current).toBe(output);
        });

        it("should not call the fallback (control) hook", () => {
          expect(mockControlHook).not.toHaveBeenCalled();
        });

        makeCommonAssertions();
      });

      describe("when a variant doesn't match the active features", () => {
        const output = Symbol("test-hook-output");

        beforeEach(() => {
          mockMatches.matchedVariant = null;
          mockControlHook.mockReturnValueOnce(output);
          ({ result } = renderHook(toggledHook, { initialProps }));
        });

        it("should call and return the output of the fallback (control) hook", () => {
          expect(mockControlHook).toHaveBeenCalledWith(initialProps);
          expect(result.current).toBe(output);
        });

        makeCommonAssertions();
      });
    };

    describe("when there are some code selection plugins", () => {
      const mockPluginsHook = vi.fn();

      beforeEach(() => {
        mockMatches.matchedVariant = {
          codeRequest: {
            default: vi.fn()
          },
          variables: {}
        };
        vi.mocked(pluginsHookFactory).mockReturnValueOnce(mockPluginsHook);
        ({ result } = renderHook(toggledHook));
      });

      makeCommonAssertions(() => {
        it("should call the plugins hook with the code matches", () => {
          expect(mockPluginsHook).toHaveBeenCalledWith(initialProps);
        });
      });
    });

    describe("when there are no code selection plugins", () => {
      beforeEach(() => {
        vi.mocked(pluginsHookFactory).mockReturnValueOnce(null);
      });

      makeCommonAssertions();
    });
  };

  describe("when a variant key is provided", () => {
    const variantKey = "test-variant-key";

    beforeEach(() => {
      const withToggledHook = withToggledHookFactory({
        getActiveFeatures,
        variantKey,
        plugins: mockPlugins
      });
      toggledHook = withToggledHook<AnyHook>(
        { default: mockControlHook },
        featuresMap
      );
    });

    makeCommonAssertions(variantKey);
  });

  describe("when a variant key is not provided", () => {
    beforeEach(() => {
      const withToggledHook = withToggledHookFactory({
        getActiveFeatures,
        plugins: mockPlugins
      });
      toggledHook = withToggledHook<AnyHook>(
        { default: mockControlHook },
        featuresMap
      );
    });

    makeCommonAssertions("bucket");
  });

  describe("when given a hook with a known type", () => {
    const withToggledHook = withToggledHookFactory({ getActiveFeatures });

    it("should keep the type of a generic hook", () => {
      const useGeneric = <TValue>(value: TValue) => value;

      const useToggled = withToggledHook({ default: useGeneric }, new Map());

      expectTypeOf(useToggled<string>).toEqualTypeOf<
        (value: string) => string
      >();
      expectTypeOf(useToggled<number>).toEqualTypeOf<
        (value: number) => number
      >();
    });

    it("should keep every signature of an overloaded hook", () => {
      interface UseOverloaded {
        (value: string): string;
        (value: number): number;
      }
      const useOverloaded: UseOverloaded = vi.fn();

      const useToggled = withToggledHook({ default: useOverloaded }, new Map());

      expectTypeOf(useToggled).toEqualTypeOf<UseOverloaded>();
    });

    it("should omit properties of the hook, which are not copied", () => {
      const useProperties = (value: string) => value.length;
      useProperties.reset = () => {};
      const useToggled = withToggledHook({ default: useProperties }, new Map());

      expect(useToggled).not.toHaveProperty("reset");
      expectTypeOf(useToggled).toEqualTypeOf<(value: string) => number>();
    });
  });
});
