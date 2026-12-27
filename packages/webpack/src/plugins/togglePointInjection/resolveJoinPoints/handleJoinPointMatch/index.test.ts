import handleJoinPointMatch from ".";
import { SCHEME, JOIN_POINTS } from "../../constants";
import getIssuerModule from "./getIssuerModule";
import resourceProxyExistsInRequestChain from "./resourceProxyExistsInRequestChain";
import type { Compilation, Module } from "webpack";
import type { ResolveData } from "../../types";

vi.mock("./getIssuerModule", () => ({ default: vi.fn() }));
vi.mock("./resourceProxyExistsInRequestChain", () => ({ default: vi.fn() }));
vi.mock("../../constants", () => ({
  SCHEME: "test-scheme",
  JOIN_POINTS: "test-join-points"
}));

describe("handleJoinPointMatch", () => {
  const resource = "test-resource";
  const compilation = {
    moduleGraph: Symbol("test-module-graph")
  } as unknown as Compilation;
  const mockOriginalRequest = "test-original-request";
  let resolveData: ResolveData;

  beforeEach(() => {
    vi.clearAllMocks();
    resolveData = {
      request: mockOriginalRequest
    } as ResolveData;
  });

  const makeCommonAssertions = () => {
    it("should get the module that issued the module request in the resolve data", () => {
      expect(getIssuerModule).toHaveBeenCalledWith({
        compilation,
        resolveData
      });
    });
  };

  describe("when the resource has an issuer module", () => {
    const mockIssuerModule = Symbol("test-module") as unknown as Module;
    beforeEach(() => {
      vi.mocked(getIssuerModule).mockReturnValue(mockIssuerModule);
    });

    const makeHasIssuerModuleAssertions = () => {
      it("should check if a resource proxy exists in the request chain of the resource being requested", () => {
        expect(resourceProxyExistsInRequestChain).toHaveBeenCalledWith({
          moduleGraph: compilation.moduleGraph,
          issuerModule: mockIssuerModule,
          proxyResource: `${SCHEME}:${JOIN_POINTS}:${resource}`
        });
      });
    };

    describe("and the resource does not have a proxy (of this resource) in its ancestor dependency chain", () => {
      beforeEach(() => {
        vi.mocked(resourceProxyExistsInRequestChain).mockReturnValue(false);
        handleJoinPointMatch({ resource, compilation, resolveData });
      });

      makeCommonAssertions();
      makeHasIssuerModuleAssertions();

      it("should redirect the request to a proxy", () => {
        expect(resolveData.request).toBe(
          `${SCHEME}:${JOIN_POINTS}:${resource}`
        );
      });
    });

    describe("and the resource already has a proxy (of this resource) in its ancestor dependency chain", () => {
      beforeEach(() => {
        vi.mocked(resourceProxyExistsInRequestChain).mockReturnValue(true);
        handleJoinPointMatch({ resource, compilation, resolveData });
      });

      makeCommonAssertions();
      makeHasIssuerModuleAssertions();

      it("should not redirect the request to a proxy, leaving the original request on the resolve data", () => {
        expect(resolveData.request).toBe(mockOriginalRequest);
      });
    });
  });

  describe("when the resource has no issuer module (i.e. it is a root module, or is a varied context module itself)", () => {
    beforeEach(() => {
      vi.mocked(getIssuerModule).mockReturnValue(undefined);
      handleJoinPointMatch({ resource, compilation, resolveData });
    });

    it("should not check if a resource proxy exists in the request chain of the resource being requested", () => {
      expect(resourceProxyExistsInRequestChain).not.toHaveBeenCalled();
    });

    it("should redirect the request to a proxy", () => {
      expect(resolveData.request).toBe(`${SCHEME}:${JOIN_POINTS}:${resource}`);
    });
  });
});
