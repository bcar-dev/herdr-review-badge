import { View, div } from "gpui-kit";
import { HoverCard, h_flex, v_flex } from "gpui-base";
import { checking, exec, notify, props, run, settings, theme, window } from "herdr";
import { MOD, Opener, REFRESH_EVERY_MS, TOOLTIP_DELAY_MS } from "./config.js";
import { BadgeState, Platform } from "./enums.js";
import { notInstalled, readAnswer, summarize } from "./lib/reviews.js";
import * as messages from "./messages.js";
import { SITES } from "./sites.js";
import { DOT_COLORS, Halo, PULSE, Size, Tooltip } from "./style.js";

/** @param {Review[]} reviews */
function openInBrowser(reviews) {
  const opener = window()?.platform === Platform.LINUX ? Opener.LINUX : Opener.OTHER;
  for (const review of reviews) {
    exec(opener, [review.url]).catch(() => notify({ title: messages.couldNotOpen(review.url), level: "error" }));
  }
}

/**
 * @param {Color} color
 * @param {number} reach pixels past the dot's edge
 * @param {boolean} pulses
 */
function halo(color, reach, pulses) {
  const tint = /** @type {Color} */ (`${color.slice(0, "#rrggbb".length)}${Halo.ALPHA}`);
  const rings = [];
  for (let past = Halo.STEP; past <= reach; past += Halo.STEP) {
    rings.push(div()
      .absolute()
      .top(-past)
      .left(-past)
      .size(Size.DOT + 2 * past)
      .rounded_full()
      .bg(tint));
  }
  return div()
    .absolute()
    .inset_0()
    .children(rings)
    .when(pulses, (element) => element.loop("opacity", PULSE));
}

/**
 * @param {BadgeState} state
 * @param {Color} grey
 */
function dot(state, grey) {
  const color = DOT_COLORS[state] ?? grey;
  const waiting = state === BadgeState.WAITING;
  return div()
    .relative()
    .size(Size.DOT)
    .flex_none()
    .child(halo(color, waiting ? Halo.GLOW_REACH : Halo.GLARE_REACH, waiting))
    .child(div()
      .id(`${MOD}-dot`)
      .absolute()
      .inset_0()
      .rounded_full()
      .bg(color));
}

/**
 * Herdr's own `tooltip()` opens after a fixed half second, so the badge draws its tooltip in a card that opens later
 * @param {string} text
 * @param {Theme} colors
 */
function tooltipCard(text, colors) {
  return v_flex()
    .px(Tooltip.PADDING_X)
    .py(Tooltip.PADDING_Y)
    .rounded(Tooltip.RADIUS)
    .bg(colors.popover)
    .border_1()
    .border_color(colors.border)
    .shadow_md()
    .text_size(Tooltip.TEXT)
    .text_color(colors.foreground)
    .children(text.split("\n").map((line) => div().child(line)));
}

export default class ReviewBadge extends View {
  /** @type {Summary | null} */
  summary = null;

  /** The width last asked of the badge's block */
  blockWidth = 0;

  /** The space after the pill, from the block's props (`end_padding`) */
  endPadding = Size.BAR_END_PADDING;

  /** The pill's width from the block's props (`width`), so the top bar's buttons share one size */
  width = /** @type {number | null} */ (null);

  /**
   * @param {unknown} _props
   * @param {AsyncContext} context
   */
  init(_props, context) {
    const width = Number(props()?.width);
    this.width = width > 0 ? width : null;
    const end = props()?.end_padding;
    if (end !== undefined) this.endPadding = Math.max(0, Number(end) || 0);
    // `herdr-app check` draws the badge once and ends: work started now would outlive it
    if (checking()) return;
    this.refresh(context);
    context.timer.every(REFRESH_EVERY_MS, (context) => this.refresh(context));
  }

  /** @param {Context} context */
  refresh(context) {
    context.spawn(async (context) => {
      const answers = await Promise.all(SITES.map((site) => exec(site.command, site.args)
        .then((result) => readAnswer(site, result), () => notInstalled(site))));
      this.summary = summarize(answers);
      context.notify();
    });
  }

  /** @param {Context} context */
  press(context) {
    if (this.summary?.state === BadgeState.WAITING) {
      openInBrowser(this.summary.reviews);
    } else {
      this.refresh(context);
    }
  }

  /**
   * A layout block keeps the width the layout gives it, so the badge sets its own: its width and the bar's end padding.
   * The badge then touches the button before it and ends where the terminal sheet below ends, whatever its count
   * @param {number} badgeWidth window pixels, which the window's zoom scales from the layout's
   */
  fitBlock(badgeWidth) {
    const px = badgeWidth / (Number(settings().zoom) || 1) + this.endPadding;
    if (px === this.blockWidth) return;
    this.blockWidth = px;
    run("layout.resize", { id: MOD, px });
  }

  render() {
    const colors = /** @type {Theme} */ (theme());
    return h_flex()
      .size_full()
      .pr(this.endPadding)
      .justify_end()
      .items_end()
      .bg(colors.chrome)
      // The tab bar's band, so the badge lines up with Files and Changes whatever the bar's height
      .child(h_flex()
        .h(Size.BAND)
        .items_center()
        .child(this.badge(colors)));
  }

  /** @param {Theme} colors */
  badge(colors) {
    const count = this.summary?.reviews.length ?? 0;
    const pill = h_flex()
      .id(MOD)
      .h(Size.HEIGHT)
      .px(this.width === null ? Size.PADDING : 0)
      .gap(Size.GAP)
      .flex_none()
      .items_center()
      .when(this.width !== null, (element) => element.w(/** @type {number} */ (this.width)).justify_center())
      .rounded(Size.RADIUS)
      .text_size(Size.TEXT)
      .text_color(colors.foreground)
      .hover((style) => style.bg(colors.hover))
      // The bar around the badge drags the window, so the badge keeps its presses from the bar
      .on_mouse_down("left", (_event, context) => context.stop_propagation())
      .on_click((_event, context) => this.press(context))
      .on_size_change((size) => this.fitBlock(size.width))
      .child(dot(this.summary?.state ?? BadgeState.FAILED, colors.muted))
      .when(count > 0, (element) => element.child(String(count)));
    return HoverCard.new(`${MOD}-tooltip`)
      .open_delay(TOOLTIP_DELAY_MS)
      .trigger(pill)
      .content(tooltipCard(this.summary?.tooltip ?? messages.CHECKING, colors));
  }
}
