import { div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { ElementId } from "../enums.js";
import * as messages from "../messages.js";
import { Tooltip } from "../style.js";

/**
 * Draws the line under the card's first line.
 * @param {Theme} colors
 */
function rule(colors) {
  return div()
    .id(ElementId.TOOLTIP_RULE)
    .w_full()
    .h(Tooltip.RULE)
    .my(Tooltip.RULE_GAP)
    .bg(colors.border);
}

/**
 * Draws the tooltip card, one line per line of `text`. While reviews wait, the card first says what a click does,
 * above a rule. The card has the theme's background color, the color of Herdr's own tooltips.
 * @param {string} text
 * @param {boolean} clickOpens
 * @param {Theme} colors
 */
export function tooltipCard(text, clickOpens, colors) {
  return v_flex()
    .px(Tooltip.PADDING_X)
    .py(Tooltip.PADDING_Y)
    .rounded(Tooltip.RADIUS)
    .bg(colors.background)
    .border_1()
    .border_color(colors.border)
    .shadow_md()
    .text_size(Tooltip.TEXT)
    .text_color(colors.foreground)
    .when(clickOpens, (element) => element
      .child(div().child(messages.OPEN_REVIEWS))
      .child(rule(colors)))
    .children(text.split(messages.LINE_BREAK).map((line) => div().child(line)));
}
