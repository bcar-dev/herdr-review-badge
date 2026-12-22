import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DEFAULT_HOME = join(homedir(), ".config", "herdr-app");
const TYPE_FILE = "gpui-kit.d.ts";
const ENCODING = "utf8";
/** Matches each element method that Herdr's type file declares. */
const ELEMENT_METHOD = /^\s+(\w+)<Self extends Element>\(this: Self/gm;

export const ElementKind = Object.freeze({ DIV: "div", H_FLEX: "h_flex", HOVER_CARD: "HoverCard", V_FLEX: "v_flex" });

const Method = Object.freeze({
  CHILD: "child",
  CHILDREN: "children",
  CONTENT: "content",
  HOVER: "hover",
  ID: "id",
  TRIGGER: "trigger",
  WHEN: "when",
});

/**
 * A component draws the element of a slot itself. The stand-in also keeps it among the children, so a test can reach
 * it.
 * @type {readonly string[]}
 */
const SLOTS = Object.freeze([Method.TRIGGER, Method.CONTENT]);

const HANDLER_PREFIX = "on_";

const RECORDED = "$";

/** A stand-in has no `then` method, so `await` does not treat it as a promise. */
const THEN = "then";

export const ElementEvent = Object.freeze({
  LEFT_DOWN: "on_mouse_down:left",
  LEFT_UP: "on_mouse_up:left",
  CLICK: "on_click",
  SIZE_CHANGE: "on_size_change",
});

/** Herdr sends these events for a click, in this order. */
const CLICK_EVENTS = Object.freeze([ElementEvent.LEFT_DOWN, ElementEvent.LEFT_UP, ElementEvent.CLICK]);

/**
 * A call to a method that the installed Herdr lacks fails here as it would in Herdr. Without Herdr, any name passes. A
 * missing file is an error when HERDR_APP_HOME names a home, as in continuous integration, and so is a file with no
 * methods, so the check never turns itself off unnoticed.
 */
function knownMethods() {
  const named = process.env.HERDR_APP_HOME;
  const file = join(named ?? DEFAULT_HOME, TYPE_FILE);
  if (!existsSync(file)) {
    if (named) throw new Error(`HERDR_APP_HOME has no ${TYPE_FILE}: ${file}`);
    return null;
  }
  const source = readFileSync(file, ENCODING);
  const names = [...source.matchAll(ELEMENT_METHOD)].map((match) => match[1]);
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

/** A mouse button comes before the handler, as in on_mouse_down("left", handler). */
function handlerKey(name, values) {
  return values.length > 1 ? `${name}:${values[0]}` : name;
}

function record(node, proxy, name, values) {
  if (name === Method.ID) {
    node.id = values[0];
  } else if (name === Method.CHILD) {
    node.children.push(values[0]);
  } else if (SLOTS.includes(name)) {
    node.children.push(values[0]);
    node[name] = values[0];
  } else if (name === Method.CHILDREN) {
    node.children.push(...values[0]);
  } else if (name === Method.WHEN) {
    if (values[0]) values[1](proxy);
  } else if (name === Method.HOVER) {
    node.hover = styled(values[0]);
  } else if (name.startsWith(HANDLER_PREFIX)) {
    (node.handlers[handlerKey(name, values)] ??= [])
      .push(values.at(-1));
  } else {
    node.style[name] = values.length > 1 ? values : values.length ? values[0] : true;
  }
}

/**
 * Records the calls that Herdr would draw from, under `$`, so a test can find an element, read what it shows and fire
 * its handlers.
 * @param {string} kind
 * @param {...unknown} args
 * @return {NativeElement}
 */
export function element(kind, ...args) {
  const node = {
    kind, args, id: null, children: [], handlers: {}, style: {}, hover: null, trigger: null, content: null,
  };
  const proxy = new Proxy(node, {
    get(_node, name) {
      if (name === RECORDED) return node;
      if (typeof name !== "string" || name === THEN) return undefined;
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
 * As in Herdr, the handlers of the element run, then those of each element around it, until one calls
 * context.stop_propagation().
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

export function click(root, target, context) {
  for (const event of CLICK_EVENTS) {
    send(root, target, event, {}, context);
  }
}
