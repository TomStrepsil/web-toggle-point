import { PLUGIN_NAME, POINT_CUTS, JOIN_POINTS, SCHEME } from "../constants.js";
import generateJoinPoint from "./generateJoinPoint/index.js";
import generatePointCut from "./generatePointCut.js";
import setupSchemeModules from "./index.js";

jest.mock("../constants", () => ({
  PLUGIN_NAME: "test-plugin-name",
  POINT_CUTS: "test-point-cuts",
  JOIN_POINTS: "test-join-points",
  SCHEME: "test-scheme"
}));
jest.mock("./generateJoinPoint", () => jest.fn());
jest.mock("./generatePointCut", () => jest.fn());

describe("setupSchemeModules", () => {
  const tap = jest.fn();
  const resolveForSchemeTap = jest.fn();
  const normalModuleFactory = {
    hooks: {
      resolveForScheme: { for: jest.fn(() => ({ tap: resolveForSchemeTap })) }
    }
  };
  const compilationHooks = {
    readResource: { for: jest.fn(() => ({ tap })) }
  };
  const NormalModule = {
    getCompilationHooks: jest.fn(() => compilationHooks)
  };
  const compilation = Symbol("test-compilation");
  const joinPointFiles = Symbol("test-join-point-files");
  const pointCuts = Symbol("test-point-cuts");

  beforeEach(() => {
    setupSchemeModules({
      NormalModule,
      compilation,
      joinPointFiles,
      pointCuts,
      normalModuleFactory
    });
  });

  it("should get the compilation hooks for the NormalModule", () => {
    expect(NormalModule.getCompilationHooks).toHaveBeenCalledWith(compilation);
  });

  it("should tap into the readResource hook for the scheme", () => {
    expect(compilationHooks.readResource.for).toHaveBeenCalledWith(SCHEME);
    expect(tap).toHaveBeenCalledWith(PLUGIN_NAME, expect.any(Function));
  });

  it("should tap into the resolveForScheme hook for the scheme", () => {
    expect(normalModuleFactory.hooks.resolveForScheme.for).toHaveBeenCalledWith(
      SCHEME
    );
    expect(resolveForSchemeTap).toHaveBeenCalledWith(
      PLUGIN_NAME,
      expect.any(Function)
    );
  });

  describe("when a resource is resolved for the scheme", () => {
    const resource = `${SCHEME}:${JOIN_POINTS}:test-path`;
    let resourceData, result;

    beforeEach(() => {
      const [, callback] = resolveForSchemeTap.mock.lastCall;
      resourceData = { resource, path: undefined, data: {} };
      result = callback(resourceData);
    });

    it("should set the resource as the resolved path, so that the module can be identified by other plugins", () => {
      expect(resourceData.data).toEqual({ path: resource });
    });

    it("should not set the path used to match module rules", () => {
      expect(resourceData.path).toBeUndefined();
    });

    it("should indicate that the resource has been resolved", () => {
      expect(result).toBe(true);
    });
  });

  describe("when a resource is read for the scheme", () => {
    let result;

    describe("and the resource is prefixed with the point cuts type", () => {
      const joinPointPath = "test-point-cut-name";
      const output = Symbol("test-output");

      beforeEach(() => {
        const [, callback] = tap.mock.lastCall;
        generatePointCut.mockReturnValue(output);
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
      const output = Symbol("test-output");

      beforeEach(() => {
        const [, callback] = tap.mock.lastCall;
        generateJoinPoint.mockReturnValue(output);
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
