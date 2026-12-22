import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { it } from "node:test";

const CHECKED = /\.(js|ts|json|md)$|^\.editorconfig$/;
const MAX_LINE_LENGTH = 120;
const ROOT = new URL("../..", import.meta.url).pathname;
const ENCODING = "utf8";
const NEWLINE = "\n";
const GIT = "git";
const GIT_FILES = Object.freeze(["ls-files", "--cached", "--others", "--exclude-standard"]);
/**
 * Herdr writes this file, so the project does not wrap its lines.
 * @type {readonly string[]}
 */
const SKIPPED = Object.freeze(["gpui-kit.d.ts"]);
/** A row of a Markdown table cannot be broken. */
const TABLE_ROW = "|";
/** The line holds a checksum, which cannot be broken. */
const PACKAGE_MANAGER = '"packageManager"';
const MARKDOWN = ".md";
const PACKAGE_FILE = "package.json";
const MOD_FOLDER = "mods/";
const SOURCE_EXTENSION = ".js";
const STYLE_FILE = "/style.js";
/** The bare number can stand anywhere in the call, for example in a ternary's branch or a sum. Zero is allowed. */
const BARE_SIZE = /\.(text_size|rounded\w*|gap)\([^)]*(?<![\w.])(?!0\b)\d/;
const HEX_COLOR = /["'`]#[0-9a-f]{3,8}["'`]/i;

function files() {
  return execFileSync(GIT, GIT_FILES, { cwd: ROOT, encoding: ENCODING })
    .split(NEWLINE)
    .filter((path) => CHECKED.test(basename(path)) && !SKIPPED.includes(basename(path)));
}

function unbreakable(path, line) {
  return (path.endsWith(MARKDOWN) && line.startsWith(TABLE_ROW))
  || (path.endsWith(PACKAGE_FILE) && line.includes(PACKAGE_MANAGER));
}

it("keeps every line within 120 characters", () => {
  const longLines = [];
  for (const path of files()) {
    readFileSync(join(ROOT, path), ENCODING)
      .split(NEWLINE)
      .forEach((line, nth) => {
        if (line.length > MAX_LINE_LENGTH && !unbreakable(path, line)) {
          longLines.push(`${path}:${nth + 1} (${line.length})`);
        }
      });
  }
  assert.deepEqual(longLines, []);
});

function modSources() {
  return files()
    .filter((path) => path.startsWith(MOD_FOLDER) && path.endsWith(SOURCE_EXTENSION))
    .map((path) => ({ path, lines: readFileSync(join(ROOT, path), ENCODING)
      .split(NEWLINE) }));
}

/** @param {RegExp} pattern */
function linesOutsideStyle(pattern) {
  return modSources()
    .filter(({ path }) => !path.endsWith(STYLE_FILE))
    .flatMap(({ path, lines }) => lines.flatMap((line, nth) => (pattern.test(line) ? [`${path}:${nth + 1}`] : [])));
}

it("sizes text, corners and gaps from the shared scale in style.js", () => {
  assert.deepEqual(linesOutsideStyle(BARE_SIZE), []);
});

it("takes every fixed color from the palette in style.js", () => {
  assert.deepEqual(linesOutsideStyle(HEX_COLOR), []);
});
