import { defineConfig } from "eslint/config";
import globals from "globals";
import examplesConfig from "../eslint.config.mjs";

export default defineConfig([
  {
    files: ["**/*.js"],
    languageOptions: {
      globals: globals.browser
    }
  },
  examplesConfig
]);
