import type { OnCodeSelected, PluginWith } from "../types";

const pluginsHookFactory = (plugins?: PluginWith<"onCodeSelected">[]) => {
  const usePlugins =
    plugins?.reduceRight<OnCodeSelected | null>(
      (out, { onCodeSelected }) =>
        (...args) => {
          onCodeSelected(...args);
          out?.(...args);
        },
      null
    ) ?? null;

  return usePlugins;
};

export default pluginsHookFactory;
