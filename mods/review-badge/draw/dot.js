import { div } from "gpui-kit";
import { BadgeState, ElementId, MotionProperty } from "../enums.js";
import { DOT_COLORS, HEX_RGB_LENGTH, Halo, PULSE, Size } from "../style.js";

/**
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

/** @param {Color} color */
export function haloTint(color) {
  return /** @type {Color} */ (`${color.slice(0, HEX_RGB_LENGTH)}${Halo.ALPHA}`);
}

/**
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
