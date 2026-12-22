import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { it } from "node:test";

const ROOT = new URL("../..", import.meta.url).pathname;
const MOD = join(ROOT, "mods", "review-badge");
const RECIPE = join(ROOT, "RECIPE.md");
const ENCODING = "utf8";
const NEWLINE = "\n";
const SOURCE_EXTENSION = ".js";

/** RECIPE.md writes a constant as `NAME = value`, and a step of a scale as `Scale.STEP = value`. */
const NAMED_CONSTANT = /`(\w+)(?:\.(\w+))? = ([^`]+)`/g;

/** @param {string} directory */
function sources(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return sources(path);
      return entry.name.endsWith(SOURCE_EXTENSION) ? [readFileSync(path, ENCODING)] : [];
    });
}

it("names only constants the mod has, with the values it gives them", () => {
  const code = sources(MOD)
    .join(NEWLINE);
  const named = [...readFileSync(RECIPE, ENCODING)
    .matchAll(NAMED_CONSTANT)];
  assert.ok(named.length);
  const missing = named
    .filter(([, name, step, value]) => !code.includes(step ? `${step}: ${value}` : `${name} = ${value}`))
    .map(([written]) => written);
  assert.deepEqual(missing, []);
});
