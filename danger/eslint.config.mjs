import tseslint from "typescript-eslint";

export default [
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tseslint.parser,
      globals: {
        danger: "readonly",
        fail: "readonly",
        schedule: "readonly",
        warn: "readonly",
        message: "readonly",
        markdown: "readonly"
      }
    }
  }
];
