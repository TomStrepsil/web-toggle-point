import { defineConfig } from "tsdown";

export default defineConfig({
  entry: { main: "src/index.ts" },
  outDir: "lib",
  format: ["esm", "cjs"],
  platform: "neutral",
  target: "es2022",
  dts: true,
  sourcemap: true
});
