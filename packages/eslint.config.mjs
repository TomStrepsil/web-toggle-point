import { defineConfig } from "eslint/config";
import globals from "globals";
import jest from "eslint-plugin-jest";
import rootConfig from "../eslint.config.mjs";

export default defineConfig([
  jest.configs["flat/recommended"],
  rootConfig,
  {
    files: ["src/**/*.js"],
    ignores: ["**/*.test.js"],
    languageOptions: {
      ecmaVersion: 2022
    }
  },
  {
    files: ["**/*.test.js", "prepare-publish.mjs"],
    languageOptions: {
      globals: globals.node
    }
  }
]);
