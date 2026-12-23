import { defineConfig } from "eslint/config";
import globals from "globals";
import playwright from "eslint-plugin-playwright";
import rootConfig from "../eslint.config.mjs";

export default defineConfig([
  rootConfig,
  {
    files: ["**/playwright.spec.{ts,js}"],
    extends: [playwright.configs["flat/recommended"]],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    }
  }
]);
