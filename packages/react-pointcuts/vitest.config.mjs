import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "react-pointcuts",
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"]
  }
});
