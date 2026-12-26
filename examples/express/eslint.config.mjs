import { defineConfig } from "eslint/config";
import globals from "globals";
import importPlugin from "eslint-plugin-import";
import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import parser from "@typescript-eslint/parser";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import examplesConfig from "../eslint.config.mjs";

export default defineConfig([
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [
      js.configs.recommended,
      importPlugin.flatConfigs.recommended,
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      reactHooks.configs["recommended-latest"],
      jsxA11y.flatConfigs.recommended,
      prettier
    ],
    settings: {
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: "./src/routes/parallel-folder-convention/tsconfig.json"
        }
      },
      react: {
        version: "detect"
      }
    },
    rules: {
      "react/prop-types": "off"
    },
    languageOptions: {
      parser,
      globals: {
        CLIENT: "readonly",
        ...globals.browser,
        ...globals.node
      }
    }
  },
  examplesConfig
]);
