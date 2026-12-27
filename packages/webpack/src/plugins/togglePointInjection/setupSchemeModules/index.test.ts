import { PLUGIN_NAME, POINT_CUTS, JOIN_POINTS, SCHEME } from "../constants.js";
import generateJoinPoint from "./generateJoinPoint/index.js";
import generatePointCut from "./generatePointCut.js";
import setupSchemeModules from "./index.js";
import type { Compilation } from "webpack";
import type { JoinPointFiles, PointCut, ResolvedOptions } from "../types.js";

vi.mock("../constants", () => ({
  PLUGIN_NAME: "test-plugin-name",
  POINT_CUTS: "test-point-cuts",
  JOIN_POINTS: "test-join-points",
  SCHEME: "test-scheme"
}));
vi.mock("./generateJoinPoint", () => ({ default: vi.fn() }));
vi.mock("./generatePointCut", () => ({ default: vi.fn() }));

describe("setupSchemeModules", () => {
  const tap = vi.fn();
  const compilationHooks = {
    readResource: { for: vi.fn(() => ({ tap })) }
  };
  const NormalModule = {
    getCompilationHooks: vi.fn(() => compilationHooks)
  };
  const compilation = Symbol("test-compilation") as unknown as Compilation;
  const joinPointFiles = Symbol(
    "test-join-point-files"
  ) as unknown as JoinPointFiles;
  const pointCuts = Symbol("test-point-cuts") as unknown as PointCut[];

  beforeEach(() => {
    setupSchemeModules({
      NormalModule:
        NormalModule as unknown as ResolvedOptions["webpackNormalModule"],
      compilation,
      joinPointFiles,
      pointCuts
    });
  });

  it("should get the compilation hooks for the NormalModule", () => {
    expect(NormalModule.getCompilationHooks).toHaveBeenCalledWith(compilation);
  });

  it("should tap into the readResource hook for the scheme", () => {
    expect(compilationHooks.readResource.for).toHaveBeenCalledWith(SCHEME);
    expect(tap).toHaveBeenCalledWith(PLUGIN_NAME, expect.any(Function));
  });

  describe("when a resource is read for the scheme", () => {
    let result: string;

    describe("and the resource is prefixed with the point cuts type", () => {
      const joinPointPath = "test-point-cut-name";
      const output = "test-output";

      beforeEach(() => {
        const [, callback] = tap.mock.lastCall!;
        vi.mocked(generatePointCut).mockReturnValue(output);
        result = callback({
          resourcePath: `${SCHEME}:${POINT_CUTS}:${joinPointPath}`
        });
      });

      it("should generate the point cut and return the generated module to the read resource hook", () => {
        expect(generatePointCut).toHaveBeenCalledWith({
          pointCuts,
          joinPointPath
        });
        expect(result).toBe(output);
      });
    });

    describe("and the resource is prefixed with the join points type", () => {
      const joinPointPath = "test-path";
      const output = "test-output";

      beforeEach(() => {
        const [, callback] = tap.mock.lastCall!;
        vi.mocked(generateJoinPoint).mockReturnValue(output);
        result = callback({
          resourcePath: `${SCHEME}:${JOIN_POINTS}:${joinPointPath}`
        });
      });

      it("should generate a join point and return the generated module to the read resource hook", () => {
        expect(generateJoinPoint).toHaveBeenCalledWith({
          joinPointFiles,
          joinPointPath
        });
        expect(result).toBe(output);
      });
    });
  });
});
