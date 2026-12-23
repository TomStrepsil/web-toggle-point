import resolve from "@rollup/plugin-node-resolve";

export default {
  input: "./src/global.ts",
  output: {
    file: "lib/global.js",
    format: "es",
    sourcemap: true
  },
  plugins: [resolve({ extensions: [".ts"] })],
  treeshake: false
};
