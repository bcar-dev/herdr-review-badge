/** A test sets what the fake app answers here, and reads back what the mod asked of it. */
export const host = {};

export function reset(changes = {}) {
  Object.assign(host, {
    waiting: [],
    /** Herdr's own name for macOS, as `window().platform` gives it. */
    platform: "macos",
    zoom: 1,
    props: {},
    checking: false,
    ran: [],
    commands: [],
    notes: [],
    /** A throw stands for a program that is not installed. */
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

export function nextCommand() {
  return new Promise((resolve) => { host.waiting.push(resolve); });
}
export function sendCommand(name) {
  for (const resolve of host.waiting.splice(0)) {
    resolve(name);
  }
}
