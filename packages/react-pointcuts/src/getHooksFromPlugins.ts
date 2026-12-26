import type { Plugin, PluginWith } from "./types";

const getHooksFromPlugins = <THook extends keyof Plugin>(
  plugins: Plugin[] = [],
  hook: THook
) =>
  plugins.filter(({ [hook]: usedHook }) => !!usedHook) as PluginWith<THook>[];

export default getHooksFromPlugins;
