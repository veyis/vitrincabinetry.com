// Lets `node --test` import route handlers: resolves the `@/` alias and `next/server`.
import { registerHooks } from "node:module";

const src = new URL("../../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    const target = specifier.startsWith("@/") ? new URL(`${specifier.slice(2)}.ts`, src).href : specifier;
    const resolved = nextResolve(target, context);
    // The package has no "type": "module", so say what these files are.
    return resolved.url.endsWith(".ts") ? { ...resolved, format: "module-typescript" } : resolved;
  },
});
