import { babel } from "@rollup/plugin-babel";
import resolve from "@rollup/plugin-node-resolve";
import external from "rollup-plugin-auto-external";
import commonjs from "@rollup/plugin-commonjs";
import keepExternalComments from "./keepExternalComments.js";
import { readdir } from "node:fs/promises";

const extensions = [".mjs", ".js", ".ts", ".tsx"];

const input = (await readdir("./src/storeFactories"))
  .filter((file) => !file.endsWith(".test.js"))
  .map((factory) => `./src/storeFactories/${factory}`);

export default {
  input,
  output: [
    {
      dir: "lib/storeFactories/",
      entryFileNames: "[name].js",
      format: "es",
      sourcemap: true
    },
    {
      dir: "lib/storeFactories/",
      entryFileNames: "[name].cjs",
      format: "cjs",
      sourcemap: true
    }
  ],
  external: ["react/jsx-runtime"],
  plugins: [
    keepExternalComments,
    babel({
      exclude: /node_modules/,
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
