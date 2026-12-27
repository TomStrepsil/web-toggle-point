import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: { main: "src/index.ts" },
    outDir: "lib",
    format: ["esm", "cjs"],
    platform: "node",
    fixedExtension: false,
    target: "es2022",
    dts: true,
    sourcemap: true
  },
  {
    entry: "src/toggleHandlers/pathSegmentToggleHandler.ts",
    outDir: "lib",
    format: "esm",
    platform: "neutral",
    target: "es2022",
    dts: true
  }
]);
