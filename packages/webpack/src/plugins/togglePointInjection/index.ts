import processPointCuts from "./processPointCuts/index.js";
import Logger from "./logger.js";
import { sep, posix } from "path";
import { PLUGIN_NAME } from "./constants.js";
import resolveJoinPoints from "./resolveJoinPoints/index.js";
import setupSchemeModules from "./setupSchemeModules/index.js";
import { validate } from "schema-utils";
import type { Schema } from "schema-utils";
import schema from "./schema.json";
import fillDefaultOptionalValues from "./fillDefaultOptionalValues.js";
import type { Compiler, WebpackPluginInstance } from "webpack";
import type {
  JoinPointFiles,
  ResolvedOptions,
  TogglePointInjectionOptions
} from "./types.js";

/**
 * A webpack plugin that injects toggle points into a build.
 *
 * Use a single instance for each webpack configuration, with a point cut for each way of toggling.
 * @example
 * ```js
 * import { TogglePointInjection } from "@web-toggle-point/webpack/plugins";
 *
 * export default {
 *   plugins: [
 *     new TogglePointInjection({
 *       pointCuts: [
 *         {
 *           name: "hooks",
 *           togglePointModule: "/src/withToggledHook",
 *           variantGlobs: ["./src/**\/__variants__/*\/*\/use!(*.test).{ts,tsx}"]
 *         },
 *         {
 *           name: "components",
 *           togglePointModule: "/src/withTogglePoint",
 *           variantGlobs: ["./src/**\/__variants__/*\/*\/!(use*|*.test).{ts,tsx}"]
 *         }
 *       ]
 *     })
 *   ]
 * };
 * ```
 */
class TogglePointInjection implements WebpackPluginInstance {
  private options: ResolvedOptions;

  /**
   * Create the plugin.
   * @param options - The point cuts to use.
   */
  constructor(options: TogglePointInjectionOptions) {
    validate(schema as Schema, options, {
      name: PLUGIN_NAME,
      baseDataPath: "options"
    });
    this.options = fillDefaultOptionalValues(options);
  }

  /**
   * Called by webpack, to install the plugin.
   * @param compiler - The webpack compiler.
   */
  apply(compiler: Compiler) {
    let NormalModule: ResolvedOptions["webpackNormalModule"],
      joinPointFiles: JoinPointFiles,
      warnings: string[],
      appRoot: string;
    compiler.hooks.beforeCompile.tapPromise(PLUGIN_NAME, async () => {
      appRoot = compiler.context.replaceAll(sep, posix.sep);
      ({ joinPointFiles, warnings } = await processPointCuts({
        appRoot,
        fileSystem: compiler.inputFileSystem!,
        options: this.options
      }));
      NormalModule = this.options.webpackNormalModule;
    });

    compiler.hooks.compilation.tap(
      PLUGIN_NAME,
      (compilation, { normalModuleFactory }) => {
        const logger = new Logger(compilation);
        logger.logWarnings(warnings);
        if (!joinPointFiles.size) {
          return;
        } else {
          logger.logJoinPoints(joinPointFiles);
        }

        const { pointCuts } = this.options;
        setupSchemeModules({
          NormalModule,
          compilation,
          joinPointFiles,
          pointCuts,
          normalModuleFactory
        });
        resolveJoinPoints({
          compilation,
          appRoot,
          normalModuleFactory,
          joinPointFiles
        });
      }
    );
  }
}

export default TogglePointInjection;
