import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/components/*.tsx",
    "!src/components/*.test.tsx",
    "src/hooks/*.ts",
    "!src/hooks/*.test.ts",
  ],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2022",
  jsx: "automatic",
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "@sector-ui/core",
    "@sector-ui/icons",
  ],
});
