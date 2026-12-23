import dts from "rollup-plugin-dts";

export default {
  input: "./src/index.ts",
  output: { file: "lib/main.d.ts", format: "es" },
  external: [/^[^./]/],
  plugins: [dts()]
};
