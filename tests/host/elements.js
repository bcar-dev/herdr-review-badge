// Stand-ins for Herdr's elements. A real element is described by chained calls and drawn by Herdr; a stand-in
// records the calls, so a test can find an element, read what it shows and fire its handlers
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Returns the element methods of the installed Herdr, read from the type file it writes, so a call to a missing method
 * fails here as it would in Herdr. Without Herdr this is null and any name passes. A missing file is an error when
 * HERDR_APP_HOME names a home (as in CI), and a file with no methods always is, so the check never switches itself off
 * unnoticed
 */
function knownMethods() {
  const named = process.env.HERDR_APP_HOME;
  const file = join(named ?? join(homedir(), ".config", "herdr-app"), "gpui-kit.d.ts");
  if (!existsSync(file)) {
    if (named) throw new Error(`HERDR_APP_HOME has no gpui-kit.d.ts: ${file}`);
    return null;
  }
  const source = readFileSync(file, "utf8");
  const names = [...source.matchAll(/^\s+(\w+)<Self extends Element>\(this: Self/gm)].map((match) => match[1]);
  if (!names.length) throw new Error(`No element methods read from ${file}: did its layout change?`);
  return new Set(names);
}
const KNOWN = knownMethods();

/** @param {string} name */
function refuseUnknown(name) {
  if (KNOWN && !KNOWN.has(name)) {
    throw new TypeError(`.${name}() is not an element method of the installed Herdr`);
  }
}

/** Returns what .hover(style) and .focus(style) set, as { method: value } */
function styled(restyle) {
  const style = {};
  const recorder = new Proxy({}, {
    get: (_target, name) => (value = true) => {
      refuseUnknown(String(name));
      style[String(name)] = value;
      return recorder;
    },
  });
  restyle(recorder);
  return style;
}

function record(node, proxy, name, values) {
  if (name === "id") {
    node.id = values[0];
  } else if (name === "child" || name === "trigger" || name === "content") {
    // A slot is drawn by its component, not as a child; the stand-in keeps it among the children so tests reach it
    node.children.push(values[0]);
    if (name !== "child") node[name] = values[0];
  } else if (name === "children") {
    node.children.push(...values[0]);
  } else if (name === "when") {
    if (values[0]) values[1](proxy);
  } else if (name === "hover" || name === "focus") {
    node[name] = styled(values[0]);
  } else if (name.startsWith("on_")) {
    // A mouse button comes before the handler: on_mouse_down("left", handler)
    (node.handlers[values.length > 1 ? `${name}:${values[0]}` : name] ??= [])
      .push(values.at(-1));
  } else {
    node.style[name] = values.length > 1 ? values : values.length ? values[0] : true;
  }
}

/**
 * `proxy.$` is what the element recorded: { kind, args, id, children, handlers, style, hover, focus, trigger, content }
 * @param {string} kind
 * @param {...unknown} args
 * @return {NativeElement}
 */
export function element(kind, ...args) {
  const node = {
    kind, args, id: null, children: [], handlers: {}, style: {}, hover: null, focus: null, trigger: null, content: null,
  };
  const proxy = new Proxy(node, {
    get(_node, name) {
      if (name === "$") return node;
      if (typeof name !== "string" || name === "then") return undefined;
      return (...values) => {
        refuseUnknown(name);
        record(node, proxy, name, values);
        return proxy;
      };
    },
  });
  return /** @type {NativeElement} */ (/** @type {unknown} */ (proxy));
}

export function* walk(node) {
  if (!node?.$) return;
  yield node;
  for (const child of node.$.children) {
    yield* walk(child);
  }
}

export function find(root, id) {
  for (const node of walk(root)) {
    if (node.$.id === id) return node;
  }
  return null;
}

export function texts(root) {
  if (typeof root === "string" || typeof root === "number") return [String(root)];
  return (root?.$?.children ?? []).flatMap(texts);
}
export function text(root) {
  return texts(root).join(" ");
}

function pathTo(root, target) {
  if (root === target) return [root];
  for (const child of root?.$?.children ?? []) {
    const path = pathTo(child, target);
    if (path) return [root, ...path];
  }
  return null;
}

/**
 * Sends an event to an element as Herdr does: its handlers run, then those of each element around it, until one
 * calls context.stop_propagation(). `event` is the method that listens, with its button if it has one: "on_click",
 * "on_mouse_down:left". on_hover is not sent this way: use `hover`
 */
export function send(root, target, event, payload, context) {
  const path = pathTo(root, target);
  assert.ok(path, `the element is not in this drawing (${event})`);
  context.stopped = false;
  for (const node of path.reverse()) {
    for (const handler of node.$.handlers[event] ?? []) {
      handler(payload, context);
    }
    if (context.stopped) break;
  }
}

const NO_KEYS = { shift: false, control: false, alt: false, platform: false };

export function click(root, target, context) {
  const pointer = { modifiers: NO_KEYS, position: { x: 0, y: 0 } };
  for (const event of ["on_mouse_down:left", "on_mouse_up:left", "on_click"]) {
    send(root, target, event, pointer, context);
  }
}
