import { div } from "gpui-kit";
import { BadgeState, ElementId, MotionProperty } from "../enums.js";
import { DOT_COLORS, HEX_RGB_LENGTH, Halo, PULSE, Size } from "../style.js";

/**
 * Draws one ring of the halo, `past` pixels past the dot's edge.
 * @param {number} past
 * @param {Color} tint
 */
function ring(past, tint) {
  return div()
    .absolute()
    .top(-past)
    .left(-past)
    .size(Size.DOT + 2 * past)
    .rounded_full()
    .bg(tint);
}

/**
 * Returns the color of the halo's rings: the dot's color at the opacity Halo.ALPHA.
 * @param {Color} color
 */
export function haloTint(color) {
  return /** @type {Color} */ (`${color.slice(0, HEX_RGB_LENGTH)}${Halo.ALPHA}`);
}

/**
 * Draws the halo's rings out to `reach` pixels past the dot's edge. The glow pulses, and the glare stays still.
 * @param {Color} color
 * @param {number} reach
 * @param {boolean} pulses
 */
function halo(color, reach, pulses) {
  const tint = haloTint(color);
  const rings = [];
  for (let past = Halo.STEP; past <= reach; past += Halo.STEP) {
    rings.push(ring(past, tint));
  }
  return div()
    .absolute()
    .inset_0()
    .children(rings)
    .when(pulses, (element) => element.loop(MotionProperty.OPACITY, PULSE));
}

/**
 * Draws the dot in its halo. While reviews wait, the dot is orange in a pulsing glow. Otherwise it sits in a still
 * glare, green when no review waits and `grey` in any other state.
 * @param {BadgeState} state
 * @param {Color} grey
 */
export function dot(state, grey) {
  const color = DOT_COLORS[state] ?? grey;
  const waiting = state === BadgeState.WAITING;
  return div()
    .relative()
    .size(Size.DOT)
    .flex_none()
    .child(halo(color, waiting ? Halo.GLOW_REACH : Halo.GLARE_REACH, waiting))
    .child(div()
      .id(ElementId.DOT)
      .absolute()
      .inset_0()
      .rounded_full()
      .bg(color));
}
