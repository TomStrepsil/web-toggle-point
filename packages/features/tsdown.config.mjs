import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "src/*.ts",
    "src/storeFactories/*.{ts,tsx}",
    "!src/**/*.test-d.{ts,tsx}"
  ],
  outDir: "lib",
  format: ["esm", "cjs"],
  platform: "node",
  fixedExtension: false,
  target: "es2022",
  dts: true,
  sourcemap: true
});
