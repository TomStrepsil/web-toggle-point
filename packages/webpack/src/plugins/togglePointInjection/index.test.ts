import processPointCuts from "./processPointCuts/index.js";
import Logger from "./logger.js";
import { PLUGIN_NAME } from "./constants.js";
import resolveJoinPoints from "./resolveJoinPoints/index.js";
import setupSchemeModules from "./setupSchemeModules/index.js";
import TogglePointInjection from "./index.js";
import fillDefaultOptionalValues from "./fillDefaultOptionalValues.js";
import { validate } from "schema-utils";
import schema from "./schema.json";
import type { Compiler } from "webpack";
import type { JoinPointFiles, TogglePointInjectionOptions } from "./types.js";

type ProcessedPointCuts = Awaited<ReturnType<typeof processPointCuts>>;

vi.mock("./logger.js", () => ({
  default: vi.fn(function (this: Logger) {
    this.logWarnings = vi.fn();
    this.logJoinPoints = vi.fn();
  })
}));
vi.mock("./constants", () => ({
  PLUGIN_NAME: "test-plugin-name"
}));
vi.mock("./processPointCuts/index.js", () => ({ default: vi.fn() }));
vi.mock("./resolveJoinPoints/index.js", () => ({ default: vi.fn() }));
vi.mock("./setupSchemeModules/index.js", () => ({ default: vi.fn() }));
vi.mock("schema-utils", () => ({ validate: vi.fn() }));
vi.mock("./schema.json", () => ({ default: Symbol("test-json") }));
const mockNormalModule = Symbol("test-normal-module");
vi.mock("./fillDefaultOptionalValues.js", () => ({
  default: vi.fn((options) => ({
    ...options,
    webpackNormalModule: mockNormalModule
  }))
}));

const createCompiler = () => ({
  context: "test-context",
  inputFileSystem: Symbol("test-input-file-system"),
  hooks: {
    beforeCompile: { tapPromise: vi.fn() },
    compilation: { tap: vi.fn() }
  }
});

describe("togglePointInjection", () => {
  let togglePointInjection: TogglePointInjection,
    compiler: ReturnType<typeof createCompiler>,
    options: TogglePointInjectionOptions;
  const pointCuts = [{ name: "test-name", togglePointModule: "test-module" }];

  beforeEach(() => {
    vi.clearAllMocks();
    compiler = createCompiler();
  });

  describe("when a webpackNormalModule option is not supplied", () => {
    beforeEach(() => {
      options = { pointCuts };
      togglePointInjection = new TogglePointInjection(options);
    });

    describe("when applying to a compiler", () => {
      beforeEach(() => {
        togglePointInjection.apply(compiler as unknown as Compiler);
      });

      it("should validate the supplied options", () => {
        expect(validate).toHaveBeenCalledWith(
          schema,
          options,
          expect.objectContaining({
            name: PLUGIN_NAME,
            baseDataPath: "options"
          })
        );
      });

      it("should fill in default optional values", () => {
        expect(fillDefaultOptionalValues).toHaveBeenCalledWith(options);
      });

      it("should tap into the beforeCompile event, indicating the plugin name", () => {
        expect(compiler.hooks.beforeCompile.tapPromise).toHaveBeenCalledWith(
          PLUGIN_NAME,
          expect.any(Function)
        );
      });

      it("should tap into the compilation event, indicating the plugin name", () => {
        expect(compiler.hooks.compilation.tap).toHaveBeenCalledWith(
          PLUGIN_NAME,
          expect.any(Function)
        );
      });

      describe("when the beforeCompile event is triggered", () => {
        let resolve: (value: ProcessedPointCuts) => void, result: Promise<void>;
        const warnings = ["test-warning"];
        const compilation = Symbol("test-compilation");
        const normalModuleFactory = Symbol("test-normal-module-factory");

        beforeEach(() => {
          vi.mocked(processPointCuts).mockReturnValue(
            new Promise((res) => {
              resolve = res;
            })
          );
          const [, beforeCompileCallback] =
            compiler.hooks.beforeCompile.tapPromise.mock.lastCall!;
          result = beforeCompileCallback();
        });

        it("should process the supplied point cuts, returning only when processed", () => {
          expect(processPointCuts).toHaveBeenCalledWith({
            appRoot: compiler.context,
            fileSystem: compiler.inputFileSystem,
            options: togglePointInjection["options"]
          });
        });

        const makeCommonAssertions = () => {
          it("should create a logger for the compilation", () => {
            expect(Logger).toHaveBeenCalledWith(compilation);
          });

          it("should log any warnings", () => {
            expect(
              vi.mocked(Logger).mock.instances[0].logWarnings
            ).toHaveBeenCalledWith(warnings);
          });
        };

        describe("when the point cuts are processed, and some are found", () => {
          const joinPointFiles = new Map([
            ["test-join-point-file", Symbol("test-join-point-file")]
          ]) as unknown as JoinPointFiles;

          beforeEach(async () => {
            resolve({ joinPointFiles, warnings });
            await result;
          });

          describe("when the compilation event is triggered", () => {
            beforeEach(() => {
              const [, compilationCallback] =
                compiler.hooks.compilation.tap.mock.lastCall!;
              compilationCallback(compilation, { normalModuleFactory });
            });

            makeCommonAssertions();

            it("should log the join points", () => {
              expect(
                vi.mocked(Logger).mock.instances[0].logJoinPoints
              ).toHaveBeenCalledWith(joinPointFiles);
            });

            it("should set up scheme modules", () => {
              expect(setupSchemeModules).toHaveBeenCalledWith({
                NormalModule: mockNormalModule,
                compilation,
                joinPointFiles,
                pointCuts,
                normalModuleFactory
              });
            });

            it("should resolve the join points", () => {
              expect(resolveJoinPoints).toHaveBeenCalledWith({
                compilation,
                appRoot: compiler.context,
                normalModuleFactory,
                joinPointFiles
              });
            });
          });
        });

        describe("when the point cuts are processed, and none are found", () => {
          beforeEach(async () => {
            resolve({ joinPointFiles: new Map(), warnings });
            await result;
          });

          describe("when the compilation event is triggered", () => {
            beforeEach(() => {
              const [, compilationCallback] =
                compiler.hooks.compilation.tap.mock.lastCall!;
              compilationCallback(compilation, {
                normalModuleFactory
              });
            });

            makeCommonAssertions();
          });
        });
      });
    });
  });
});
