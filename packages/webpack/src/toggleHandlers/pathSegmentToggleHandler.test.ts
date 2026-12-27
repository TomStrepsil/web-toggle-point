import pathSegmentToggleHandler from "./pathSegmentToggleHandler.js";
import type {
  FeaturesTree,
  ToggleHandlerOptions
} from "./pathSegmentToggleHandler.js";

const toggleOutcome = Symbol("test-outcome");
const togglePoint = vi.fn<
  (joinPoint: symbol, featuresMap: FeaturesTree<symbol>) => symbol
>(() => toggleOutcome);
const joinPoint = Symbol("mock-join-point");

describe("pathSegmentToggleHandler", () => {
  let result: symbol;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("given no variant paths", () => {
    beforeEach(() => {
      result = pathSegmentToggleHandler({
        togglePoint,
        joinPoint,
        variantPathMap: new Map()
      });
    });

    it("should call the toggle point with the join point module and an empty map", () => {
      expect(togglePoint).toHaveBeenCalledWith(joinPoint, new Map());
    });

    it("should return the outcome of the toggle point", () => {
      expect(result).toBe(toggleOutcome);
    });
  });

  [1, 2, 3].forEach((segmentCount) => {
    const keyArray = [...Array(segmentCount).keys()];

    describe(`given a list of variant paths with ${segmentCount} path segments (after the variants path)`, () => {
      let variantPathMap: Map<string, symbol>;

      beforeEach(() => {
        const segments = keyArray.map((key) => `test-segment-${key}/`);
        variantPathMap = new Map([
          [
            `./__variants__/${segments.join("")}test-variant.js`,
            Symbol("test-variant")
          ],
          [
            `./__variants__/${segments.reverse().join("")}test-variant.js`,
            Symbol("test-variant")
          ]
        ]);
        result = pathSegmentToggleHandler({
          togglePoint,
          joinPoint,
          variantPathMap
        });
      });

      it("should call the toggle point with the join point module and a map", () => {
        expect(togglePoint).toHaveBeenCalledWith(joinPoint, expect.any(Map));
      });

      it("should return the outcome of the toggle point", () => {
        expect(result).toBe(toggleOutcome);
      });

      describe("when the toggle point interrogates the map", () => {
        let map: FeaturesTree<symbol>;

        beforeEach(() => {
          [, map] = togglePoint.mock.lastCall!;
        });

        it("should return a map containing maps for each segment, concluding with the variant at the leaf node", () => {
          for (const key of variantPathMap.keys()) {
            const segments = key.split("/").slice(0, -1);
            let node: symbol | FeaturesTree<symbol> = map;
            for (const segment of segments.slice(2)) {
              expect(node).toBeInstanceOf(Map);
              node = (node as FeaturesTree<symbol>).get(segment)!;
            }
            expect(node).toBe(variantPathMap.get(key));
          }
        });
      });
    });
  });

  describe("when given a toggle point with a type", () => {
    interface TestModule {
      default: () => string;
    }

    const joinPoint: TestModule = { default: () => "test-control" };
    const variantPathMap = new Map<string, TestModule>();

    it("should accept a toggle point that needs a map with a known depth", () => {
      const togglePoint = <TCode>(
        { default: control }: { default: TCode },
        featuresMap: Map<string, Map<string, { default: TCode }>>
      ) => featuresMap.get("feature")?.get("variant")?.default ?? control;

      expectTypeOf(
        pathSegmentToggleHandler({ togglePoint, joinPoint, variantPathMap })
      ).toEqualTypeOf<() => string>();
    });

    it("should accept a toggle point that needs a tree with any depth", () => {
      const togglePoint = (
        joinPoint: TestModule,
        featuresMap: FeaturesTree<TestModule>
      ) => featuresMap.size;

      expectTypeOf(
        pathSegmentToggleHandler({ togglePoint, joinPoint, variantPathMap })
      ).toEqualTypeOf<number>();
    });

    it("should not accept a toggle point that does not take a map", () => {
      type TogglePoint = ToggleHandlerOptions<
        TestModule,
        string
      >["togglePoint"];

      expectTypeOf<
        (joinPoint: TestModule, featuresMap: string) => string
      >().not.toExtend<TogglePoint>();
    });
  });
});
