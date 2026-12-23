import { defineConfig } from "eslint/config";
import globals from "globals";
import importPlugin from "eslint-plugin-import";
import js from "@eslint/js";
import jsdoc from "eslint-plugin-jsdoc";
import markdown from "@eslint/markdown";
import prettier from "eslint-plugin-prettier/recommended";
import workspaces from "eslint-plugin-workspaces";

const scripts = ["*.{js,mjs}", "**/*.{js,mjs}"];
const markDowns = ["*.md", "**/*.md"];

export default defineConfig([
  workspaces.configs["flat/recommended"],
  {
    files: scripts,
    ignores: ["**/docs/**", "**/danger/**"],
    extends: [
      js.configs.recommended,
      importPlugin.flatConfigs.recommended,
      prettier
    ],
    languageOptions: {
      ecmaVersion: "latest"
    }
  },
  {
    files: scripts,
    ...jsdoc.configs["flat/recommended"],
    rules: {
      "jsdoc/valid-types": "off" // Needed to allow JSDoc external: types (needed for documentation) in "mode:typescript" (needed for types)
    }
  },
  {
    files: ["**/eslint.config.mjs"],
    rules: {
      "workspaces/no-relative-imports": "off",
      "workspaces/require-dependency": "off"
    }
  },
  {
    files: markDowns,
    plugins: { markdown },
    language: "markdown/gfm"
  },
  {
    files: ["dangerfile.js"],
    languageOptions: {
      sourceType: "script",
      globals: globals.node
    }
  }
]);
