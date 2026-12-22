import { registerHooks } from "node:module";

/**
 * Herdr gives a mod these modules, which Node cannot resolve.
 * @type {Readonly<Record<string, string>>}
 */
export const STAND_INS = Object.freeze({
  herdr: "./herdr.js",
  "gpui-kit": "./gpui-kit.js",
  "gpui-base": "./gpui-base.js",
});

registerHooks({
  resolve(specifier, context, next) {
    const file = STAND_INS[specifier];
    return file ? { url: new URL(file, import.meta.url).href, shortCircuit: true } : next(specifier, context);
  },
});
