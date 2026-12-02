// Loaded before the tests (node --import): answers the modules Herdr gives a mod with the stand-ins beside this file
import { registerHooks } from "node:module";

const STAND_INS = { herdr: "./herdr.js", "gpui-kit": "./gpui-kit.js", "gpui-base": "./gpui-base.js" };

registerHooks({
  resolve(specifier, context, next) {
    const file = STAND_INS[specifier];
    return file ? { url: new URL(file, import.meta.url).href, shortCircuit: true } : next(specifier, context);
  },
});
