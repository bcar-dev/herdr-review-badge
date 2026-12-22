import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { it } from "node:test";
import { STAND_INS } from "../host/register.js";

const MOD = new URL("../../mods/review-badge", import.meta.url).pathname;
const IMPORT = /^import[^"]*"([^"]+)";$/gm;
const ENCODING = "utf8";
const SOURCE_EXTENSION = ".js";
const RELATIVE = ".";
const LIB = "lib/";
const HOST_MODULES = Object.keys(STAND_INS);

/** @return {Map<string, string[]>} */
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
