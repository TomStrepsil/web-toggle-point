import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "webpack",
    globals: true,
    typecheck: { enabled: true }
  }
});
