import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/components/*.ts",
    "!src/components/*.test.ts",
    "src/composables/*.ts",
    "!src/composables/*.test.ts",
  ],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2022",
  external: ["vue", "@sector-ui/core", "@sector-ui/icons"],
});
