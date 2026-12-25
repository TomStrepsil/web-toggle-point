import { defineConfig } from "eslint/config";
import globals from "globals";
import rootConfig from "../eslint.config.mjs";
import tseslint from "typescript-eslint";
import vitest from "@vitest/eslint-plugin";

const typeScripts = ["src/**/*.{ts,tsx}"];
const tests = ["**/*.test.{js,jsx}", "test/**/*.js", "vitest.setup.js"];
const rootConfigWithTypeScript = rootConfig.map((config) =>
  config.files?.includes("**/*.{js,mjs}")
    ? { ...config, files: [...config.files, "**/*.jsx", ...typeScripts] }
    : config
);

export default defineConfig([
  {
    files: tests,
    ...vitest.configs.recommended,
    languageOptions: {
      globals: vitest.environments.env.globals
    }
  },
  rootConfigWithTypeScript,
  {
    settings: {
      "import/resolver": {
        node: { extensions: [".js", ".mjs", ".json", ".ts", ".tsx"] },
        typescript: true
      }
    }
  },
  {
    files: typeScripts,
    languageOptions: {
      parser: tseslint.parser
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin
    },
    rules: {
      ...tseslint.configs.eslintRecommended.rules,
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error"
    }
  },
  {
    files: ["**/*.test.{js,jsx}", "prepare-publish.mjs"],
    languageOptions: {
      globals: globals.node
    }
  }
]);
