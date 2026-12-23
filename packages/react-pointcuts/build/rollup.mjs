import pkg from "../package.json" with { type: "json" };
import { babel } from "@rollup/plugin-babel";
import resolve from "@rollup/plugin-node-resolve";
import external from "rollup-plugin-auto-external";
import commonjs from "@rollup/plugin-commonjs";
import keepExternalComments from "./keepExternalComments.mjs";

const extensions = [".mjs", ".js", ".ts", ".tsx"];

export default {
  input: "./src/index.ts",
  output: [
    {
      file: pkg.exports.import,
      format: "es",
      sourcemap: true
    },
    {
      file: pkg.exports.require,
      format: "cjs",
      sourcemap: true
    }
  ],
  external: ["react/jsx-runtime"],
  plugins: [
    keepExternalComments,
    babel({
      exclude: [/node_modules/],
      babelHelpers: "bundled",
      extensions
    }),
    resolve({
      preferBuiltins: true,
      extensions: [...extensions, ".json", ".node"]
    }),
    commonjs(),
    external()
  ],
  preserveSymlinks: true
};
