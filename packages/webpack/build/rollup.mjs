import pkg from "../package.json" with { type: "json" };
import { babel } from "@rollup/plugin-babel";
import resolve from "@rollup/plugin-node-resolve";
import external from "rollup-plugin-auto-external";
import commonjs from "@rollup/plugin-commonjs";
import keepExternalComments from "./keepExternalComments.mjs";
import dts from "rollup-plugin-dts";
import json from "@rollup/plugin-json";

const extensions = [".mjs", ".js", ".ts", ".tsx"];

const javascript = {
  input: "./src/index.ts",
  output: [
    {
      file: pkg.exports["./plugins"].require,
      format: "cjs",
      sourcemap: true
    },
    {
      file: pkg.exports["./plugins"].import,
      format: "es",
      sourcemap: true
    }
  ],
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
    json(),
    commonjs(),
    external()
  ]
};

// only the types are removed, since this is compiled along with the application code it handles
const toggleHandler = {
  input: "./src/toggleHandlers/pathSegmentToggleHandler.ts",
  output: {
    file: pkg.exports["./pathSegmentToggleHandler"].default,
    format: "es"
  },
  plugins: [
    babel({
      babelHelpers: "bundled",
      babelrc: false,
      configFile: false,
      extensions,
      presets: ["@babel/preset-typescript"]
    })
  ]
};

const types = [
  { input: "./src/index.ts", file: pkg.exports["./plugins"].types.import },
  {
    input: "./src/toggleHandlers/pathSegmentToggleHandler.ts",
    file: pkg.exports["./pathSegmentToggleHandler"].types
  }
].map(({ input, file }) => ({
  input,
  output: { file, format: "es" },
  external: [/^[^./]/],
  plugins: [dts()]
}));

export default [javascript, toggleHandler, ...types];
