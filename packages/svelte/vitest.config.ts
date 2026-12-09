import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [svelte({ hot: false })],
  resolve: {
    // Vitest runs transforms in SSR mode by default, which resolves
    // `svelte` to its server build (lifecycle functions unavailable).
    // Force the browser/client conditions so mount() works under jsdom.
    conditions: ["browser"],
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
    include: ["src/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
  },
});