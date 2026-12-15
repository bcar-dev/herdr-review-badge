import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Herdr uses this home when HERDR_APP_HOME names none. */
const DEFAULT_HOME = join(homedir(), ".config", "herdr-app");
/** Herdr writes this type file into its home. */
const TYPE_FILE = "gpui-kit.d.ts";
/** Herdr writes the type file in this encoding. */
const ENCODING = "utf8";
/** Matches each element method that Herdr's type file declares. */
const ELEMENT_METHOD = /^\s+(\w+)<Self extends Element>\(this: Self/gm;

/** The stand-ins draw these kinds of element. */
export const ElementKind = Object.freeze({ DIV: "div", H_FLEX: "h_flex", HOVER_CARD: "HoverCard", V_FLEX: "v_flex" });

/** The stand-in records these element methods apart from the styles. */
const Method = Object.freeze({
  CHILD: "child",
  CHILDREN: "children",
  CONTENT: "content",
  FOCUS: "focus",
  HOVER: "hover",
  ID: "id",
  TRIGGER: "trigger",
  WHEN: "when",
});

/**
 * These methods fill a slot. A component draws the element of a slot, not as a child. The stand-in also keeps it
 * among the children, so a test can reach it.
 * @type {readonly string[]}
 */
const SLOTS = Object.freeze([Method.TRIGGER, Method.CONTENT]);

/**
 * These methods style an element under the pointer or in focus.
 * @type {readonly string[]}
 */
const STATE_STYLES = Object.freeze([Method.HOVER, Method.FOCUS]);

/** Starts the name of each method that adds an event handler. */
const HANDLER_PREFIX = "on_";

/** This field of a stand-in holds what it recorded. */
const RECORDED = "$";

/** A stand-in has no `then` method, so `await` does not treat it as a promise. */
const THEN = "then";

/**
 * A test sends these events to an element. The key of a mouse button's handler names the button after the method, as
 * handlerKey writes it.
 */
export const ElementEvent = Object.freeze({
  LEFT_DOWN: "on_mouse_down:left",
  LEFT_UP: "on_mouse_up:left",
  CLICK: "on_click",
  SIZE_CHANGE: "on_size_change",
});

/** Herdr sends these events for a click, in this order. */
const CLICK_EVENTS = Object.freeze([ElementEvent.LEFT_DOWN, ElementEvent.LEFT_UP, ElementEvent.CLICK]);

const NO_KEYS = Object.freeze({ shift: false, control: false, alt: false, platform: false });

/**
 * Returns the element methods of the installed Herdr, read from the type file it writes. A call to a missing method
 * then fails here as it would in Herdr. Without Herdr, this is null and any name passes. A missing file is an error
 * when HERDR_APP_HOME names a home, as in continuous integration. A file with no methods is always an error, so the
 * check never turns itself off unnoticed.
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

/** Returns what .hover(style) and .focus(style) set, as { method: value }. */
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

/**
 * Returns the key of a handler in what a stand-in recorded. A mouse button comes before the handler, as in
 * on_mouse_down("left", handler), and the key then names the button after the method.
 */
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
  } else if (STATE_STYLES.includes(name)) {
    node[name] = styled(values[0]);
  } else if (name.startsWith(HANDLER_PREFIX)) {
    (node.handlers[handlerKey(name, values)] ??= [])
      .push(values.at(-1));
  } else {
    node.style[name] = values.length > 1 ? values : values.length ? values[0] : true;
  }
}

/**
 * Returns a stand-in for one of Herdr's elements. Herdr draws a real element from its chained calls. A stand-in records
 * the calls, so a test can find an element, read what it shows and fire its handlers. `proxy.$` is what the element
 * recorded, with the fields kind, args, id, children, handlers, style, hover, focus, trigger and content.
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
 * Sends an event to an element as Herdr does. Its handlers run, then those of each element around it, until one calls
 * context.stop_propagation(). `event` is the method that listens, with its button if it has one, for example
 * "on_click" or "on_mouse_down:left". A test does not send on_hover this way, and uses `hover` instead.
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
  const pointer = { modifiers: NO_KEYS, position: { x: 0, y: 0 } };
  for (const event of CLICK_EVENTS) {
    send(root, target, event, pointer, context);
  }
}
