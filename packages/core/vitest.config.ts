import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // isBrowser() and SSR-safety helpers are verified against a DOM env.
    environment: "jsdom",
  },
});
