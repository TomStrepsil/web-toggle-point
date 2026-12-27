import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "features",
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.js"],
    typecheck: { enabled: true }
  }
});
