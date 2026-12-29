import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      include: ["domain/**/*.ts"],
      reporter: ["text", "json-summary"],
    },
  },
});
