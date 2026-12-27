import { describe, expectTypeOf, it } from "vitest";
import pathSegmentToggleHandler from "./pathSegmentToggleHandler";
import type { FeaturesTree } from "./pathSegmentToggleHandler";

interface TestModule {
  default: () => string;
}

declare const joinPoint: TestModule;
declare const variantPathMap: Map<string, TestModule>;

describe("pathSegmentToggleHandler", () => {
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
    pathSegmentToggleHandler({
      // @ts-expect-error -- not a map
      togglePoint: (joinPoint: TestModule, featuresMap: string) => featuresMap,
      joinPoint,
      variantPathMap
    });
  });
});
