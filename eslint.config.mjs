import { createRequire } from "node:module";
import { defineConfig, globalIgnores } from "eslint/config";

const require = createRequire(import.meta.url);

// Side-by-side TS 6 API for typescript-eslint v8 (typescript-eslint#10940).
// ESLint 10 plugin context polyfills are built into eslint-config-next@16.4.0+.
const Module = require("node:module");
const originalLoad = Module._load;
const tsV6 = require("typescript-v6");
Module._load = function (request) {
  if (request === "typescript") {
    return tsV6;
  }
  return originalLoad.apply(this, arguments);
};

// Dynamically import Next.js ESLint configs after hooking Module._load
const nextVitals = (await import("eslint-config-next/core-web-vitals")).default;
const nextTs = (await import("eslint-config-next/typescript")).default;

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    ".claude/**", // Claude Code worktrees (claude -w)
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
