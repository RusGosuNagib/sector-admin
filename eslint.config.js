import globals from "globals";

export default [
  {
    ignores: ["node_modules/**", "test-results/**", "playwright-report/**"]
  },
  {
    files: ["assets/js/**/*.js", "tests/**/*.js", "scripts/**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      "no-undef": "error",
      "no-redeclare": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-unused-vars": ["warn", { "args": "none" }],
      "no-console": "off"
    }
  }
];
