import { defineConfig } from "eslint/config";
import globals from "globals";
import importPlugin from "eslint-plugin-import";
import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import * as mdx from "eslint-plugin-mdx";
import parser from "@typescript-eslint/parser";
import pluginNext from "@next/eslint-plugin-next";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import examplesConfig from "../eslint.config.mjs";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"],
    extends: [
      js.configs.recommended,
      importPlugin.flatConfigs.recommended,
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      reactHooks.configs["recommended-latest"],
      jsxA11y.flatConfigs.recommended,
      prettier
    ],
    rules: {
      ...pluginNext.configs.recommended.rules,
      "react/prop-types": "off"
    },
    languageOptions: {
      parser,
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    plugins: {
      "@next/next": pluginNext
    },
    settings: {
      "import/resolver": {
        typescript: true
      },
      react: {
        version: "detect"
      }
    }
  },
  examplesConfig,
  {
    files: ["**/*.mdx"],
    ...mdx.flat
  }
]);
