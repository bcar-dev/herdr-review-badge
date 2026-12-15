/**
 * Holds the state of the fake app behind this module. A test sets what the app answers, and reads back what the mod
 * asked of it.
 */
export const host = {};

/** Sets the fake app back to its first state, then applies `changes`. */
export function reset(changes = {}) {
  Object.assign(host, {
    /**
     * Holds the loops of the mod that wait for a command. Each test resets the fake app, so the list holds the current
     * test's loops only.
     */
    waiting: [],
    /** Herdr's own name for macOS, as `window().platform` gives it. */
    platform: "macos",
    zoom: 1,
    props: {},
    checking: false,
    ran: [],
    commands: [],
    notes: [],
    /** Answers a program that the mod runs. A throw stands for a program that is not installed. */
    exec: () => ({ code: 0, stdout: "", stderr: "" }),
  }, changes);
  return host;
}
reset();

export function theme() {
  return new Proxy({}, { get: (_colors, name) => `theme.${String(name)}` });
}
export function window() {
  return { platform: host.platform };
}
export function settings() {
  return { zoom: host.zoom };
}
export function props() {
  return host.props;
}
export function checking() {
  return host.checking;
}

export async function exec(command, args = [], options = {}) {
  host.ran.push({ command, args, options });
  return { code: 0, stdout: "", stderr: "", ...(await host.exec(command, args, options)) };
}

export function run(name, args = {}) {
  host.commands.push({ name, args });
  return null;
}

export function notify(note) {
  host.notes.push(note);
  return `note-${host.notes.length}`;
}

/**
 * Waits for the next command sent to the mod, as a key bound to "<mod>.<command>" sends it. A test sends one with
 * sendCommand.
 */
export function nextCommand() {
  return new Promise((resolve) => { host.waiting.push(resolve); });
}
export function sendCommand(name) {
  for (const resolve of host.waiting.splice(0)) {
    resolve(name);
  }
}
