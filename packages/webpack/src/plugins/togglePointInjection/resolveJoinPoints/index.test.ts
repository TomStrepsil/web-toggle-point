import { PLUGIN_NAME } from "../constants";
import handleJoinPointMatch from "./handleJoinPointMatch";
import { sep, join } from "path";
import resolveJoinPoints from ".";
import type { Compilation } from "webpack";
import type {
  JoinPointFiles,
  NormalModuleFactory,
  ResolveData
} from "../types";

type MockResolveData = Pick<ResolveData, "context" | "request">;

vi.mock("../constants", () => ({
  PLUGIN_NAME: "test-plugin-name"
}));
vi.mock("./handleJoinPointMatch", () => ({ default: vi.fn() }));

describe("resolveJoinPoints", () => {
  let mockResolvedResource: string | false;
  const mockResolve = vi.fn(
    (
      context: object,
      lookupStartPath: string,
      request: string,
      resolveContext: object,
      callback: (error: null, resolved: string | false) => void
    ) => callback(null, mockResolvedResource)
  );
  const compilation = {
    resolverFactory: {
      get: vi.fn(() => ({
        resolve: mockResolve
      }))
    }
  };
  const normalModuleFactory = {
    hooks: {
      beforeResolve: {
        tapPromise: vi.fn()
      }
    }
  };
  const appRoot = "/test-app-root";

  const act = (joinPointFiles: JoinPointFiles) =>
    resolveJoinPoints({
      compilation: compilation as unknown as Compilation,
      appRoot,
      normalModuleFactory:
        normalModuleFactory as unknown as NormalModuleFactory,
      joinPointFiles
    });

  const makeCommonAssertions = () => {
    it("should get a resolver for normal modules", () => {
      expect(compilation.resolverFactory.get).toHaveBeenCalledWith("normal", {
        dependencyType: "esm"
      });
    });

    it("should tap into the beforeResolve event, indicating the plugin name", () => {
      expect(
        normalModuleFactory.hooks.beforeResolve.tapPromise
      ).toHaveBeenCalledWith(PLUGIN_NAME, expect.any(Function));
    });
  };

  describe("when there are no join points previously identified", () => {
    beforeEach(() => {
      act(new Map());
    });

    makeCommonAssertions();

    describe("when the beforeResolve event is triggered", () => {
      let beforeResolveCallback: () => Promise<void>;

      beforeEach(() => {
        [, beforeResolveCallback] =
          normalModuleFactory.hooks.beforeResolve.tapPromise.mock.lastCall!;
        vi.clearAllMocks();
        beforeResolveCallback();
      });

      it("should not try to handle a match", () => {
        expect(handleJoinPointMatch).not.toHaveBeenCalled();
      });
    });
  });

  describe("when there are some join points previously identified", () => {
    const joinPointFile = "/test-folder/test-join-point-file";
    beforeEach(() => {
      act(
        new Map([
          [joinPointFile, Symbol("test-value")]
        ]) as unknown as JoinPointFiles
      );
    });

    makeCommonAssertions();

    describe("when the beforeResolve event is triggered", () => {
      let beforeResolveCallback: (
          resolveData: MockResolveData
        ) => Promise<void>,
        resolveData: MockResolveData;

      beforeEach(() => {
        [, beforeResolveCallback] =
          normalModuleFactory.hooks.beforeResolve.tapPromise.mock.lastCall!;
      });

      describe("and the request is for a file outside the app root", () => {
        beforeEach(() => {
          resolveData = {
            context: "test-foreign-context",
            request: "./test-request"
          };
          beforeResolveCallback(resolveData);
        });

        it("should not try to handle a match", () => {
          expect(handleJoinPointMatch).not.toHaveBeenCalled();
        });
      });

      const makeCommonAssertions = () => {
        it("should resolve the request to a module file", () => {
          expect(mockResolve).toHaveBeenCalledWith(
            {},
            resolveData.context,
            resolveData.request,
            {},
            expect.any(Function)
          );
        });
      };

      describe("and the request is for a file within the app root", () => {
        beforeEach(() => {
          resolveData = {
            context: appRoot.replaceAll("/", sep),
            request: "/test-request"
          };
        });

        describe("and an error is thrown whilst trying to resolve", () => {
          beforeEach(() => {
            mockResolve.mockImplementationOnce(() => {
              throw new Error("Test error");
            });
            beforeResolveCallback(resolveData);
          });

          makeCommonAssertions();

          it("should not try to handle a match", () => {
            expect(handleJoinPointMatch).not.toHaveBeenCalled();
          });
        });

        describe("and the file cannot be resolved", () => {
          beforeEach(() => {
            mockResolvedResource = false;
            beforeResolveCallback(resolveData);
          });

          makeCommonAssertions();

          it("should not try to handle a match", () => {
            expect(handleJoinPointMatch).not.toHaveBeenCalled();
          });
        });

        describe("and the file is not a join point", () => {
          beforeEach(() => {
            mockResolvedResource = join(appRoot, "some-other-file");
            beforeResolveCallback(resolveData);
          });

          makeCommonAssertions();

          it("should not try to handle a match", () => {
            expect(handleJoinPointMatch).not.toHaveBeenCalled();
          });
        });

        describe("and the file is a join point", () => {
          beforeEach(() => {
            mockResolvedResource = join(appRoot, joinPointFile);
            vi.mocked(handleJoinPointMatch).mockClear();
            beforeResolveCallback(resolveData);
          });

          makeCommonAssertions();

          it("should handle the match", () => {
            expect(handleJoinPointMatch).toHaveBeenCalledWith({
              resource: joinPointFile,
              compilation,
              resolveData
            });
          });
        });
      });
    });
  });
});
