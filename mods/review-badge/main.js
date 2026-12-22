import { View } from "gpui-kit";
import { checking, nextCommand, run, settings, theme } from "herdr";
import { askSites } from "./ask.js";
import { openInBrowser } from "./browser.js";
import { MOD, REFRESH_EVERY_MS } from "./config.js";
import { badgeWithTooltip } from "./draw/badge.js";
import { block } from "./draw/block.js";
import { Command, HerdrCommand } from "./enums.js";
import { pressOpensReviews, summarize } from "./lib/reviews.js";
import { SAMPLE_ANSWERS } from "./lib/samples.js";
import { readProps } from "./props.js";

export default class ReviewBadge extends View {
  /** @type {Summary | null} */
  summary = null;

  blockWidth = 0;

  /**
   * Read once, so a preview stays a preview and its made-up addresses never reach the browser.
   * @type {Readonly<BadgeProps>}
   */
  badgeProps;

  /**
   * `herdr-app check` runs init for real, draws the badge once and ends. Work started then would outlive the check.
   * @param {unknown} _props
   * @param {AsyncContext} context
   */
  init(_props, context) {
    this.badgeProps = readProps();
    if (this.badgeProps.preview) {
      this.summary = summarize(SAMPLE_ANSWERS);
      return;
    }
    if (checking()) return;
    this.refresh(context);
    context.timer.every(REFRESH_EVERY_MS, (context) => this.refresh(context));
    context.spawn((context) => this.listen(context));
  }

  /**
   * Herdr ends the loop at the call to `context.notify()` once a newer build of the mod runs.
   * @param {AsyncContext} context
   */
  async listen(context) {
    for (;;) {
      if ((await nextCommand()) === Command.PRESS) this.press(context);
      context.notify();
    }
  }

  /** @param {Context} context */
  refresh(context) {
    context.spawn(async (context) => {
      this.summary = summarize(await askSites());
      context.notify();
    });
  }

  /** @param {Context} context */
  press(context) {
    if (this.badgeProps.preview) return;
    if (pressOpensReviews(this.summary)) {
      openInBrowser(this.summary.reviews);
    } else {
      this.refresh(context);
    }
  }

  /**
   * A layout block keeps the width that the layout gives it, so the view sets the width itself. Herdr reports
   * the badge's width in window pixels, which are layout pixels scaled by the window's zoom.
   * @param {number} badgeWidth
   */
  fitBlock(badgeWidth) {
    const px = badgeWidth / (Number(settings().zoom) || 1) + this.badgeProps.endPadding;
    if (px === this.blockWidth) return;
    this.blockWidth = px;
    run(HerdrCommand.RESIZE_BLOCK, { id: MOD, px });
  }

  render() {
    const colors = /** @type {Theme} */ (theme());
    const { endPadding, width } = this.badgeProps;
    return block(colors, endPadding, badgeWithTooltip(this.summary, colors, width, {
      press: (context) => this.press(context),
      resize: (width) => this.fitBlock(width),
    }));
  }
}
