import { h_flex } from "gpui-base";
import { Size } from "../style.js";

/**
 * The tab bar centers its Files and Changes buttons in a band along the bottom of the bar. The badge sits in the same
 * band, so it lines up with them whatever the bar's height.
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
