import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { it } from "node:test";
import { STAND_INS } from "../host/register.js";

const MOD = new URL("../../mods/review-badge", import.meta.url).pathname;
const IMPORT = /^import[^"]*"([^"]+)";$/gm;
const ENCODING = "utf8";
const SOURCE_EXTENSION = ".js";
/** Starts every import of one of the mod's own files. */
const RELATIVE = ".";
/** Starts the path of every file in lib/, which must stay free of Herdr. */
const LIB = "lib/";
/** The modules that Herdr gives a mod, which the tests replace with stand-ins. */
const HOST_MODULES = Object.keys(STAND_INS);

/**
 * Maps each file of the mod, by its path in the mod, to what it imports.
 * @return {Map<string, string[]>}
 */
function imports() {
  const found = new Map();
  for (const entry of readdirSync(MOD, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(SOURCE_EXTENSION)) continue;
    const path = relative(MOD, join(entry.parentPath, entry.name));
    const names = [...readFileSync(join(MOD, path), ENCODING)
      .matchAll(IMPORT)].map(([, name]) => (name.startsWith(RELATIVE) ? join(dirname(path), name) : name));
    found.set(path, names);
  }
  return found;
}

it("has no file that imports itself back through others", () => {
  const graph = imports();
  const loops = [];
  const done = new Set();
  /** @param {string} path @param {string[]} trail */
  const walk = (path, trail) => {
    if (trail.includes(path)) {
      loops.push([...trail.slice(trail.indexOf(path)), path].join(" > "));
      return;
    }
    if (done.has(path)) return;
    done.add(path);
    for (const next of graph.get(path) ?? []) {
      walk(next, [...trail, path]);
    }
  };
  for (const path of graph.keys()) {
    walk(path, []);
  }
  assert.deepEqual(loops, []);
});

it("keeps lib/ free of Herdr, so node runs its rules", () => {
  const graph = imports();
  /**
   * Returns the modules of Herdr that a file reaches through its imports.
   * @param {string} path
   * @param {Set<string>} seen
   * @return {string[]}
   */
  const reached = (path, seen = new Set()) => {
    if (HOST_MODULES.includes(path)) return [path];
    if (seen.has(path)) return [];
    seen.add(path);
    return (graph.get(path) ?? []).flatMap((next) => reached(next, seen));
  };
  const leaks = [...graph.keys()].filter((path) => path.startsWith(LIB))
    .flatMap((path) => reached(path)
      .map((name) => `${path} reaches ${name}`));
  assert.deepEqual(leaks, []);
});
