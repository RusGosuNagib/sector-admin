import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@sector-ui/core": `${import.meta.dirname}/../core/src/index.ts`,
      "@sector-ui/icons": `${import.meta.dirname}/../icons/src/icons.ts`,
    },
  },
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: { pretendToBeVisual: true },
    },
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
