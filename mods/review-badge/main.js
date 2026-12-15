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

/**
 * Converts window pixels to layout pixels. The window's zoom scales layout pixels into window pixels.
 * @param {number} windowPixels
 */
function layoutPixels(windowPixels) {
  return windowPixels / (Number(settings().zoom) || 1);
}

export default class ReviewBadge extends View {
  /** @type {Summary | null} */
  summary = null;

  /** Holds the width that the view last asked Herdr to give the badge's block. */
  blockWidth = 0;

  /**
   * Holds the block's props, which init reads once. A preview then stays a preview, so its made-up addresses never
   * reach the browser.
   * @type {Readonly<BadgeProps>}
   */
  badgeProps;

  /**
   * Reads the block's props, then asks the sites now and every REFRESH_EVERY_MS, and listens for key commands. A
   * preview shows the made-up reviews and reads nothing. While `herdr-app check` runs, the view starts nothing. That
   * check draws the badge once and ends, and work started then would still run after it ends.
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
   * Waits for the commands that keys send to the mod. A key bound to "review-badge.press" does what a click does.
   * Herdr ends the loop at the call to `context.notify()` once a newer build of the mod runs.
   * @param {AsyncContext} context
   */
  async listen(context) {
    for (;;) {
      if ((await nextCommand()) === Command.PRESS) this.press(context);
      context.notify();
    }
  }

  /**
   * Asks every site, then draws the badge again with their answers.
   * @param {Context} context
   */
  refresh(context) {
    context.spawn(async (context) => {
      this.summary = summarize(await askSites());
      context.notify();
    });
  }

  /**
   * Runs on a click and on the press command. While reviews wait, it opens them in the browser. In any other state, it
   * asks the sites again. In a preview, it does nothing, because the made-up reviews are not real requests.
   * @param {Context} context
   */
  press(context) {
    if (this.badgeProps.preview) return;
    if (pressOpensReviews(this.summary)) {
      openInBrowser(this.summary.reviews);
    } else {
      this.refresh(context);
    }
  }

  /**
   * Sets the width of the badge's block to `badgeWidth`, the badge's width in window pixels, plus the end padding. A
   * layout block keeps the width that the layout gives it, so the view sets the width itself. The badge then touches
   * the button before it and ends where the terminal sheet below ends, whatever its count.
   * @param {number} badgeWidth
   */
  fitBlock(badgeWidth) {
    const px = layoutPixels(badgeWidth) + this.badgeProps.endPadding;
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
