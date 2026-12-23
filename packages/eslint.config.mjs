import { defineConfig } from "eslint/config";
import globals from "globals";
import jest from "eslint-plugin-jest";
import rootConfig from "../eslint.config.mjs";
import tseslint from "typescript-eslint";

const typeScripts = ["src/**/*.{ts,tsx}"];
const rootConfigWithTypeScript = rootConfig.map((config) =>
  config.files?.includes("**/*.{js,mjs}")
    ? { ...config, files: [...config.files, ...typeScripts] }
    : config
);

export default defineConfig([
  jest.configs["flat/recommended"],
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
    files: ["**/*.test.js", "prepare-publish.mjs"],
    languageOptions: {
      globals: globals.node
    }
  }
]);
