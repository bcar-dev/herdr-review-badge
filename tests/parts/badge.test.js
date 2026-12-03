import assert from "node:assert/strict";
import { beforeEach, it } from "node:test";
import { REFRESH_EVERY_MS, TOOLTIP_DELAY_MS } from "../../mods/review-badge/config.js";
import { DOT_COLORS, Halo, PULSE } from "../../mods/review-badge/style.js";
import { click, find, send, text, texts, walk } from "../host/elements.js";
import { host, reset } from "../host/herdr.js";
import { mount } from "../host/mount.js";

const PULL = "https://github.com/acme/app/pull/7";
const MERGE = "https://gitlab.com/acme/app/-/merge_requests/3";
const GITHUB_WAITING = { items: [{ title: "Fix login", html_url: PULL }] };
const GITLAB_WAITING = { data: { currentUser: { reviewRequestedMergeRequests: { nodes: [
  { title: "Add export", webUrl: MERGE },
] } } } };
const GITHUB_EMPTY = { items: [] };
const GITLAB_EMPTY = { data: { currentUser: { reviewRequestedMergeRequests: { nodes: [] } } } };

/**
 * Answers each site's tool with what it prints; a tool given no answer is not installed
 * @param {{ gh?: unknown, glab?: unknown }} printed
 */
function sitesAnswer(printed) {
  host.exec = (command) => {
    if (!(command in printed)) throw new Error(`${command}: command not found`);
    return { stdout: JSON.stringify(printed[command]) };
  };
}

/** @param {{ gh?: unknown, glab?: unknown }} printed */
async function badgeWith(printed) {
  sitesAnswer(printed);
  const mounted = mount();
  await mounted.context.idle();
  return mounted;
}

/** @param {NativeElement} root */
function badge(root) {
  return find(root, "review-badge");
}

/** @param {NativeElement} root */
function hoverCard(root) {
  return find(root, "review-badge-tooltip");
}

/** @param {NativeElement} root */
function tooltip(root) {
  return texts(hoverCard(root).$.content).join("\n");
}

/** @param {NativeElement} root */
function dotColor(root) {
  return find(root, "review-badge-dot").$.style.bg;
}

/** @param {NativeElement} root */
function dotPulses(root) {
  return "loop" in find(root, "review-badge-dot").$.style;
}

/** @param {NativeElement} root */
function pulse(root) {
  return [...walk(badge(root))].find((node) => node.$.style.loop)?.$.style.loop ?? null;
}

/** @param {NativeElement} root */
function rings(root) {
  const tint = `${dotColor(root).slice(0, "#rrggbb".length)}${Halo.ALPHA}`;
  return [...walk(badge(root))].filter((node) => node.$.style.bg === tint).length;
}

function opened() {
  return host.ran.filter(({ command }) => command === "open" || command === "xdg-open");
}

beforeEach(() => reset());

it("asks both sites, then shows a still orange dot in a pulsing glow, and the count, while reviews wait", async () => {
  const { draw } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_WAITING });
  assert.deepEqual(host.ran.map(({ command }) => command), ["gh", "glab"]);
  const root = draw();
  assert.equal(dotColor(root), DOT_COLORS.waiting);
  assert.equal(dotPulses(root), false);
  assert.deepEqual(pulse(root), ["opacity", PULSE]);
  assert.equal(rings(root), Halo.GLOW_REACH);
  assert.equal(text(badge(root)), "2");
  assert.equal(tooltip(root), "2 reviews waiting\n• Fix login\n• Add export");
});

it("shows a green dot in a still glare, and no count, when nothing waits", async () => {
  const root = (await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY })).draw();
  assert.equal(dotColor(root), DOT_COLORS.clear);
  assert.equal(pulse(root), null);
  assert.equal(rings(root), Halo.GLARE_REACH);
  assert.equal(text(badge(root)), "");
  assert.equal(tooltip(root), "No review waiting");
});

it("shows a grey dot in a still glare until the sites answer", () => {
  sitesAnswer({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY });
  const root = mount().draw();
  assert.equal(dotColor(root), "theme.muted");
  assert.equal(pulse(root), null);
  assert.equal(rings(root), Halo.GLARE_REACH);
  assert.equal(tooltip(root), "Checking for reviews");
});

it("matches the tab bar's Files and Changes buttons, in the band along the bar's bottom", () => {
  const root = mount().draw();
  const band = /** @type {NativeElement} */ (root.$.children[0]);
  const { h, px, rounded, text_size: textSize } = badge(root).$.style;
  assert.deepEqual([root.$.style.items_end, band.$.style.h, h, px, rounded, textSize], [true, 35, 28, 9, 7, 12.5]);
});

it("sizes its block to its own width and the bar's end padding, once a width", () => {
  const { draw, context } = mount();
  const root = draw();
  for (const width of [34, 34, 47.5]) {
    send(root, badge(root), "on_size_change", { width, height: 28 }, context);
  }
  assert.deepEqual(host.commands, [
    { name: "layout.resize", args: { id: "review-badge", px: 42 } },
    { name: "layout.resize", args: { id: "review-badge", px: 55.5 } },
  ]);
});

it("sizes its block in layout pixels when the window is zoomed", () => {
  reset({ zoom: 1.25 });
  const { draw, context } = mount();
  const root = draw();
  send(root, badge(root), "on_size_change", { width: 42.5, height: 35 }, context);
  assert.deepEqual(host.commands, [{ name: "layout.resize", args: { id: "review-badge", px: 42 } }]);
});

it("opens its tooltip after the pointer rests on it for 0.75 s", async () => {
  const root = (await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY })).draw();
  assert.equal(hoverCard(root).$.style.open_delay, TOOLTIP_DELAY_MS);
  assert.equal(TOOLTIP_DELAY_MS, 750);
});

it("leaves out a site whose tool is not installed", async () => {
  const root = (await badgeWith({ glab: GITLAB_EMPTY })).draw();
  assert.equal(dotColor(root), DOT_COLORS.clear);
});

it("opens every waiting review in the browser on a click, without checking again", async () => {
  const { draw, context } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_WAITING });
  const root = draw();
  host.ran = [];
  click(root, badge(root), context);
  assert.deepEqual(host.ran.map(({ command, args }) => [command, ...args]), [["open", PULL], ["open", MERGE]]);
});

it("opens the reviews with xdg-open on Linux", async () => {
  reset({ platform: "linux" });
  const { draw, context } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_EMPTY });
  const root = draw();
  click(root, badge(root), context);
  assert.deepEqual(opened().map(({ command }) => command), ["xdg-open"]);
});

it("tells when the browser could not be reached", async () => {
  const { draw, context } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_EMPTY });
  host.exec = () => { throw new Error("open: command not found"); };
  const root = draw();
  click(root, badge(root), context);
  await context.idle();
  assert.deepEqual(host.notes, [{ title: `Could not open ${PULL}`, level: "error" }]);
});

it("keeps its presses from the bar around it, which drags the window", async () => {
  const { draw, context } = await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY });
  const root = draw();
  send(root, badge(root), "on_mouse_down:left", {}, context);
  assert.equal(context.stopped, true);
});

it("checks again on a click when nothing waits", async () => {
  const { draw, context } = await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY });
  sitesAnswer({ gh: GITHUB_WAITING, glab: GITLAB_EMPTY });
  const root = draw();
  click(root, badge(root), context);
  await context.idle();
  assert.equal(dotColor(draw()), DOT_COLORS.waiting);
  assert.deepEqual(opened(), []);
});

it("checks again every minute", async () => {
  const { draw, context } = await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY });
  assert.deepEqual(context.timers.map(({ ms }) => ms), [REFRESH_EVERY_MS]);
  sitesAnswer({ gh: GITHUB_EMPTY, glab: GITLAB_WAITING });
  context.tick();
  await context.idle();
  assert.equal(text(badge(draw())), "1");
});

it("asks nothing while `herdr-app check` loads it", async () => {
  reset({ checking: true });
  const { context } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_WAITING });
  assert.deepEqual(host.ran, []);
  assert.deepEqual(context.timers, []);
});
