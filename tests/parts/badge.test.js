import assert from "node:assert/strict";
import { beforeEach, it } from "node:test";
import { Opener, REFRESH_EVERY_MS, TOOLTIP_DELAY_MS } from "../../mods/review-badge/config.js";
import { Command, ElementId, Platform } from "../../mods/review-badge/enums.js";
import { haloTint } from "../../mods/review-badge/draw/dot.js";
import { LINE_BREAK } from "../../mods/review-badge/messages.js";
import { DOT_COLORS, Halo, PULSE, Tooltip } from "../../mods/review-badge/style.js";
import { ElementEvent, click, find, send, text, texts, walk } from "../host/elements.js";
import { host, reset, sendCommand } from "../host/herdr.js";
import { mount } from "../host/mount.js";

const PULL = "https://github.com/example/app/pull/7";
const MERGE = "https://gitlab.com/example/app/-/merge_requests/3";
const GITHUB_WAITING = { items: [{ title: "Fix login", html_url: PULL }] };
const GITLAB_WAITING = { data: { currentUser: { reviewRequestedMergeRequests: { nodes: [
  { title: "Add export", webUrl: MERGE },
] } } } };
const GITHUB_EMPTY = { items: [] };
const GITLAB_EMPTY = { data: { currentUser: { reviewRequestedMergeRequests: { nodes: [] } } } };
/** @type {readonly string[]} */
const OPENERS = Object.freeze(Object.values(Opener));
/** An element's .loop() call records this style. */
const LOOP = "loop";

/**
 * Answers each site's tool with what it prints. A tool given no answer is not installed.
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
  return find(root, ElementId.BADGE);
}

/** @param {NativeElement} root */
function hoverCard(root) {
  return find(root, ElementId.TOOLTIP);
}

/** @param {NativeElement} root */
function tooltip(root) {
  return texts(hoverCard(root).$.content).join(LINE_BREAK);
}

/**
 * Returns the thickness of the line under the card's first line, or null when the card has no such line.
 * @param {NativeElement} root
 */
function rule(root) {
  return find(hoverCard(root).$.content, ElementId.TOOLTIP_RULE)?.$.style.h ?? null;
}

/** @param {NativeElement} root */
function dotColor(root) {
  return find(root, ElementId.DOT).$.style.bg;
}

/** @param {NativeElement} root */
function dotPulses(root) {
  return LOOP in find(root, ElementId.DOT).$.style;
}

/** @param {NativeElement} root */
function pulse(root) {
  return [...walk(badge(root))].find((node) => LOOP in node.$.style)?.$.style[LOOP] ?? null;
}

/** @param {NativeElement} root */
function rings(root) {
  const tint = haloTint(dotColor(root));
  return [...walk(badge(root))].filter((node) => node.$.style.bg === tint).length;
}

function opened() {
  return host.ran.filter(({ command }) => OPENERS.includes(command));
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
  assert.equal(tooltip(root), "Click to open Pull/Merge requests\n2 reviews waiting\n• Fix login\n• Add export");
  assert.equal(rule(root), Tooltip.RULE);
});

it("shows a green dot in a still glare, and no count, when nothing waits", async () => {
  const root = (await badgeWith({ gh: GITHUB_EMPTY, glab: GITLAB_EMPTY })).draw();
  assert.equal(dotColor(root), DOT_COLORS.clear);
  assert.equal(pulse(root), null);
  assert.equal(rings(root), Halo.GLARE_REACH);
  assert.equal(text(badge(root)), "");
  assert.equal(tooltip(root), "No review waiting");
  assert.equal(rule(root), null);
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
    send(root, badge(root), ElementEvent.SIZE_CHANGE, { width, height: 28 }, context);
  }
  assert.deepEqual(host.commands, [
    { name: "layout.resize", args: { id: "review-badge", px: 42 } },
    { name: "layout.resize", args: { id: "review-badge", px: 55.5 } },
  ]);
});

it("takes the width its block's props give, centered, so the top bar's buttons share one size", () => {
  reset({ props: { width: 44 } });
  const { style } = badge(mount().draw()).$;
  assert.deepEqual([style.w, style.justify_center], [44, true]);
  reset();
  assert.equal(badge(mount().draw()).$.style.w, undefined);
});

it("sizes its block in layout pixels when the window is zoomed", () => {
  reset({ zoom: 1.25 });
  const { draw, context } = mount();
  const root = draw();
  send(root, badge(root), ElementEvent.SIZE_CHANGE, { width: 42.5, height: 35 }, context);
  assert.deepEqual(host.commands, [{ name: "layout.resize", args: { id: "review-badge", px: 42 } }]);
});

it("ends its block where its end_padding prop says, or with the bar's padding when the prop is not 0 or more", () => {
  for (const [padding, px] of [[0, 34], [12, 46], [-4, 42], ["wide", 42]]) {
    reset({ props: { end_padding: padding } });
    const { draw, context } = mount();
    const root = draw();
    send(root, badge(root), ElementEvent.SIZE_CHANGE, { width: 34, height: 28 }, context);
    assert.deepEqual(host.commands, [{ name: "layout.resize", args: { id: "review-badge", px } }], String(padding));
  }
});

it("sizes its block unzoomed, with the bar's padding, when the layout gives no props and the window no zoom", () => {
  reset({ props: null, zoom: undefined });
  const { draw, context } = mount();
  const root = draw();
  send(root, badge(root), ElementEvent.SIZE_CHANGE, { width: 34, height: 28 }, context);
  assert.deepEqual(host.commands, [{ name: "layout.resize", args: { id: "review-badge", px: 42 } }]);
});

it("shows the made-up reviews of a preview, asks no site, and opens nothing on a click", async () => {
  reset({ props: { preview: true } });
  const { draw, context } = mount();
  await context.idle();
  const root = draw();
  assert.deepEqual([text(badge(root)), dotColor(root)], ["3", DOT_COLORS.waiting]);
  click(root, badge(root), context);
  sendCommand(Command.PRESS);
  await context.idle();
  assert.deepEqual([host.ran, context.timers], [[], []]);
});

it("keeps the props it started with, so a preview never opens its made-up reviews", async () => {
  reset({ props: { preview: true } });
  const { draw, context } = mount();
  host.props = {};
  const root = draw();
  click(root, badge(root), context);
  sendCommand(Command.PRESS);
  await context.idle();
  assert.deepEqual(host.ran, []);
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

it("does what a click does when its shortcut sends review-badge.press", async () => {
  const { context } = await badgeWith({ gh: GITHUB_WAITING, glab: GITLAB_WAITING });
  host.ran = [];
  sendCommand(Command.PRESS);
  await context.idle();
  assert.deepEqual(host.ran.map(({ command, args }) => [command, ...args]), [["open", PULL], ["open", MERGE]]);
});

it("opens the reviews with xdg-open on Linux", async () => {
  reset({ platform: Platform.LINUX });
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
  send(root, badge(root), ElementEvent.LEFT_DOWN, {}, context);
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
