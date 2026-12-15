import { HoverCard, h_flex } from "gpui-base";
import { TOOLTIP_DELAY_MS } from "../config.js";
import { BadgeState, ElementId, MouseButton } from "../enums.js";
import { pressOpensReviews } from "../lib/reviews.js";
import * as messages from "../messages.js";
import { Size } from "../style.js";
import { dot } from "./dot.js";
import { tooltipCard } from "./tooltip.js";

/**
 * Draws the badge, which holds the dot and, while reviews wait, their count. A `width` other than null gives the badge
 * that width, with its content centered. The block around the badge drags the window, so the badge stops the
 * propagation of its own left presses.
 * @param {Summary | null} summary
 * @param {Theme} colors
 * @param {number | null} width
 * @param {BadgeHandlers} handlers
 */
function badge(summary, colors, width, handlers) {
  const count = summary?.reviews.length ?? 0;
  return h_flex()
    .id(ElementId.BADGE)
    .h(Size.HEIGHT)
    .px(Size.PADDING)
    .gap(Size.GAP)
    .flex_none()
    .items_center()
    .when(width !== null, (element) => element.w(/** @type {number} */ (width)).justify_center())
    .rounded(Size.RADIUS)
    .text_size(Size.TEXT)
    .text_color(colors.foreground)
    .hover((style) => style.bg(colors.hover))
    .on_mouse_down(MouseButton.LEFT, (_event, context) => context.stop_propagation())
    .on_click((_event, context) => handlers.press(context))
    .on_size_change((size) => handlers.resize(size.width))
    .child(dot(summary?.state ?? BadgeState.FAILED, colors.muted))
    .when(count > 0, (element) => element.child(String(count)));
}

/**
 * Draws the badge with its tooltip card. Herdr's own `tooltip()` opens after a fixed half second, so the card is the
 * content of a hover card, which opens after TOOLTIP_DELAY_MS. The summary is null until the sites first answer.
 * @param {Summary | null} summary
 * @param {Theme} colors
 * @param {number | null} width
 * @param {BadgeHandlers} handlers
 */
export function badgeWithTooltip(summary, colors, width, handlers) {
  const trigger = badge(summary, colors, width, handlers);
  return HoverCard.new(ElementId.TOOLTIP)
    .open_delay(TOOLTIP_DELAY_MS)
    .trigger(trigger)
    .content(tooltipCard(summary?.tooltip ?? messages.CHECKING, pressOpensReviews(summary), colors));
}
