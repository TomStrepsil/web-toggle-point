import processVariantFiles from "./processVariantFiles/index.js";
import getVariantPaths from "./getVariantPaths.js";
import processPointCuts from "./index.js";
import type { FileSystem, JoinPointFiles, ResolvedPointCut } from "../types.js";

vi.mock("./processVariantFiles/index", () => ({ default: vi.fn() }));
vi.mock("./getVariantPaths", () => ({
  default: vi.fn(() => Symbol("test-variant-files"))
}));

describe("processPointCuts", () => {
  const pointCuts = [1, 2, 3].map(
    (key): ResolvedPointCut => ({
      name: `test-point-cut-${key}`,
      togglePointModule: `test-toggle-point-${key}`,
      variantGlobs: [`test-variant-glob-${key}`],
      joinPointResolver: vi.fn(),
      toggleHandler: `test-toggle-handler-${key}`
    })
  );
  const appRoot = "test-app-root";
  const fileSystem = Symbol("test-file-system") as unknown as FileSystem;
  let warnings: string[], joinPointFiles: JoinPointFiles;

  beforeEach(async () => {
    vi.clearAllMocks();
    ({ warnings, joinPointFiles } = await processPointCuts({
      appRoot,
      fileSystem,
      options: { pointCuts }
    }));
  });

  it("should get variant files for each of the point cuts", () => {
    for (const { variantGlobs } of pointCuts) {
      expect(getVariantPaths).toHaveBeenCalledWith({
        variantGlobs,
        appRoot,
        fileSystem
      });
    }
  });

  it("should process the variant files, and keep a shared record of config files found between each point cut", () => {
    for (const [index, pointCut] of pointCuts.entries()) {
      const variantPaths = vi.mocked(getVariantPaths).mock.results[index].value;
      expect(processVariantFiles).toHaveBeenCalledWith({
        variantPaths,
        joinPointFiles,
        pointCut,
        warnings,
        configFiles: expect.any(Map),
        fileSystem,
        appRoot
      });
    }
    expect(
      new Set(
        vi
          .mocked(processVariantFiles)
          .mock.calls.map(([{ configFiles }]) => configFiles)
      ).size
    ).toEqual(1);
  });

  it("should return an array of warnings an a map of join point files", () => {
    expect(warnings).toBeInstanceOf(Array);
    expect(joinPointFiles).toBeInstanceOf(Map);
  });
});
