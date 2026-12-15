import { registerHooks } from "node:module";

/**
 * The stand-ins beside this file for the modules that Herdr gives a mod. Node loads this file before the tests, through
 * `node --import`, and the hook below answers each import of those modules with its stand-in.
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
