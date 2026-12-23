import { defineConfig } from "eslint/config";
import reactConfig from "../eslint.react.config.mjs";

export default defineConfig([
  reactConfig,
  {
    languageOptions: {
      globals: {
        CLIENT: "writable"
      }
    }
  }
]);
