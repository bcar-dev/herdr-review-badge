import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { checking, exec, notify, theme, window } from "herdr";
import { MOD, Opener, REFRESH_EVERY_MS } from "./config.js";
import { BadgeState, Platform } from "./enums.js";
import { notInstalled, readAnswer, summarize } from "./lib/reviews.js";
import * as messages from "./messages.js";
import { SITES } from "./sites.js";
import { DOT_COLORS, GLOW_ALPHA, PULSE, Size } from "./style.js";

/** @param {Review[]} reviews */
function openInBrowser(reviews) {
  const opener = window()?.platform === Platform.LINUX ? Opener.LINUX : Opener.OTHER;
  for (const review of reviews) {
    exec(opener, [review.url]).catch(() => notify({ title: messages.couldNotOpen(review.url), level: "error" }));
  }
}

/**
 * @param {Color} color
 * @param {boolean} pulses
 */
function glow(color, pulses) {
  return div()
    .absolute()
    .inset_0()
    .rounded_full()
    .bg(/** @type {Color} */ (`${color}${GLOW_ALPHA}`))
    .when(pulses, (element) => element.loop("opacity", PULSE));
}

/**
 * @param {BadgeState} state
 * @param {Color} grey
 */
function dot(state, grey) {
  const color = DOT_COLORS[state];
  return h_flex()
    .relative()
    .size(Size.GLOW)
    .flex_none()
    .items_center()
    .justify_center()
    .when(color !== undefined, (element) => element.child(glow(color ?? grey, state === BadgeState.WAITING)))
    .child(div()
      .size(Size.DOT)
      .rounded_full()
      .bg(color ?? grey));
}

export default class ReviewBadge extends View {
  /** @type {Summary | null} */
  summary = null;

  /**
   * @param {unknown} _props
   * @param {AsyncContext} context
   */
  init(_props, context) {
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

  render() {
    const colors = /** @type {Theme} */ (theme());
    return h_flex()
      .size_full()
      .pr(Size.BAR_END_PADDING)
      .items_center()
      .bg(colors.chrome)
      .border_b(Size.BORDER)
      .border_color(colors.border)
      .child(this.badge(colors));
  }

  /** @param {Theme} colors */
  badge(colors) {
    const count = this.summary?.reviews.length ?? 0;
    return h_flex()
      .id(MOD)
      .h(Size.HEIGHT)
      .px(Size.PADDING)
      .gap(Size.GAP)
      .flex_none()
      .items_center()
      .rounded_full()
      .text_size(Size.TEXT)
      .text_color(colors.foreground)
      .hover((style) => style.bg(colors.hover))
      .tooltip(this.summary?.tooltip ?? messages.CHECKING)
      // The bar around the badge drags the window, so the badge keeps its presses from the bar
      .on_mouse_down("left", (_event, context) => context.stop_propagation())
      .on_click((_event, context) => this.press(context))
      .child(dot(this.summary?.state ?? BadgeState.FAILED, colors.muted))
      .when(count > 0, (element) => element.child(String(count)));
  }
}
