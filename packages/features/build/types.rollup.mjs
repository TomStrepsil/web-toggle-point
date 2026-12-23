import dts from "rollup-plugin-dts";
import { readdir } from "node:fs/promises";
import { basename, extname } from "node:path";

const directory = "./src/storeFactories";
const factories = (await readdir(directory)).filter(
  (file) => !file.includes(".test.")
);

// one configuration per factory, so that each has a self-contained declaration file
export default factories.map((file) => ({
  input: `${directory}/${file}`,
  output: {
    file: `lib/storeFactories/${basename(file, extname(file))}.d.ts`,
    format: "es"
  },
  external: [/^[^./]/],
  plugins: [dts()]
}));
