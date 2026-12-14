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
/** These arguments make git list the tracked files and the new files that .gitignore does not list. */
const GIT_FILES = Object.freeze(["ls-files", "--cached", "--others", "--exclude-standard"]);
/**
 * Herdr writes this file, so the project does not wrap its lines.
 * @type {readonly string[]}
 */
const SKIPPED = Object.freeze(["gpui-kit.d.ts"]);
/** Starts each row of a Markdown table. A row cannot be broken. */
const TABLE_ROW = "|";
/** Names the line of package.json that holds the package manager's name and its checksum, which cannot be broken. */
const PACKAGE_MANAGER = '"packageManager"';
const MARKDOWN = ".md";
const PACKAGE_FILE = "package.json";
const MOD_FOLDER = "mods/";
const SOURCE_EXTENSION = ".js";
const STYLE_FILE = "/style.js";
/**
 * Matches a bare number other than zero in a call that sizes text, corners or gaps. The number can stand anywhere in
 * the call, for example in a ternary's branch or a sum. The call can set any corner, as `rounded_t` does.
 */
const BARE_SIZE = /\.(text_size|rounded\w*|gap)\([^)]*(?<![\w.])(?!0\b)\d/;
const HEX_COLOR = /["'`]#[0-9a-f]{3,8}["'`]/i;

/**
 * Lists git's files, new ones included, so that the files .gitignore lists, such as an editor's or a tool's own folder,
 * are left out.
 */
function files() {
  return execFileSync(GIT, GIT_FILES, { cwd: ROOT, encoding: ENCODING })
    .split(NEWLINE)
    .filter((path) => CHECKED.test(basename(path)) && !SKIPPED.includes(basename(path)));
}

/** Tells whether a line may pass 120 characters. */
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
