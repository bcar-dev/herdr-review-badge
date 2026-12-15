import { h_flex } from "gpui-base";
import { Size } from "../style.js";

/**
 * Draws the badge's block in the theme's chrome color, with `badge` at its right end, `endPadding` pixels from the
 * block's end. The badge sits in a band along the bottom of the bar, the band where the tab bar centers its Files and
 * Changes buttons. The badge then lines up with those buttons whatever the bar's height.
 * @param {Theme} colors
 * @param {number} endPadding
 * @param {NativeElement} badge
 */
export function block(colors, endPadding, badge) {
  return h_flex()
    .size_full()
    .pr(endPadding)
    .justify_end()
    .items_end()
    .bg(colors.chrome)
    .child(h_flex()
      .h(Size.BAND)
      .items_center()
      .child(badge));
}
