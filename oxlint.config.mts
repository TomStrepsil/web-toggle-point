import playwright from "eslint-plugin-playwright";
import testingLibrary from "eslint-plugin-testing-library";
import { defineConfig } from "oxlint";

export default defineConfig({
  categories: { correctness: "error" },
  plugins: [
    "eslint",
    "import",
    "jsx-a11y",
    "oxc",
    "react",
    "typescript",
    "unicorn"
  ],
  jsPlugins: ["eslint-plugin-workspaces"],
  options: { reportUnusedDisableDirectives: "error" },
  env: { es2024: true },
  rules: {
    "import/export": "error",
    "import/named": "error",
    "import/no-duplicates": "warn",
    "import/no-named-as-default": "warn",
    "import/no-named-as-default-member": "warn",
    "no-case-declarations": "error",
    "no-empty": "error",
    "no-fallthrough": "error",
    "no-prototype-builtins": "error",
    "no-regex-spaces": "error",
    "react/display-name": "error",
    "react/exhaustive-deps": "warn",
    "react/jsx-no-comment-textnodes": "error",
    "react/jsx-no-target-blank": "error",
    "react/no-unescaped-entities": "error",
    "react/no-unknown-property": "error",
    "react/require-render-return": "error",
    "react/rules-of-hooks": "error",
    "workspaces/no-absolute-imports": "error",
    "workspaces/no-relative-imports": "error",
    "workspaces/require-dependency": "error"
  },
  overrides: [
    {
      files: ["**/*.{js,jsx,mjs}"],
      env: { node: true },
      rules: { "no-redeclare": "error", "no-undef": "error" }
    },
    {
      files: ["examples/**/*.{js,jsx}"],
      env: { browser: true }
    },
    {
      files: [
        "packages/*/{src,test}/**/*.{ts,tsx}",
        "packages/*/vitest.setup.ts"
      ],
      rules: {
        "no-var": "error",
        "prefer-const": "error",
        "prefer-rest-params": "error",
        "prefer-spread": "error",
        "typescript/consistent-type-imports": "error",
        "typescript/no-explicit-any": "error"
      }
    },
    {
      files: [
        "packages/**/*.test.{ts,tsx}",
        "packages/*/{test/**,vitest.setup.ts}"
      ],
      plugins: ["vitest"],
      jsPlugins: ["eslint-plugin-testing-library"],
      env: { vitest: true },
      rules: {
        ...testingLibrary.configs["flat/react"].rules,
        "testing-library/no-render-in-lifecycle": "off",
        "vitest/expect-expect": [
          "error",
          { assertFunctionNames: ["expect", "expectTypeOf"] }
        ],
        "vitest/no-commented-out-tests": "error",
        "vitest/no-identical-title": "error",
        "vitest/no-import-node-test": "error",
        "vitest/no-interpolation-in-snapshots": "error",
        "vitest/no-mocks-import": "error",
        "vitest/no-unneeded-async-expect-function": "error",
        "vitest/prefer-called-exactly-once-with": "error",
        "vitest/require-mock-type-parameters": "off"
      }
    },
    {
      files: ["examples/express/**"],
      globals: { CLIENT: "readonly" }
    },
    {
      files: ["examples/next/**"],
      plugins: ["nextjs"]
    },
    {
      files: ["examples/*/playwright.config.ts"],
      rules: {
        "workspaces/no-relative-imports": "off",
        "workspaces/require-dependency": "off"
      }
    },
    {
      files: ["examples/**/playwright.spec.{js,ts}"],
      jsPlugins: ["eslint-plugin-playwright"],
      rules: {
        ...playwright.configs["flat/recommended"].rules,
        "playwright/max-nested-describe": ["warn", { max: 7 }]
      }
    }
  ]
});
