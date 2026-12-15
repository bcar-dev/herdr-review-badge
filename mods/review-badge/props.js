import { props } from "herdr";
import { Size } from "./style.js";

/**
 * Reads the props of the badge's block in the layout, once, when the badge starts. Herdr types them as any, and the
 * layout may leave out each one or give it any type, so each one falls back to a default.
 * @return {Readonly<BadgeProps>}
 */
export function readProps() {
  const given = /** @type {BlockProps} */ (props() ?? {});
  return Object.freeze({
    preview: given.preview === true,
    width: fixedWidth(given.width),
    endPadding: endPadding(given.end_padding),
  });
}

/**
 * Returns the badge's width from the `width` prop, so the top bar's buttons can share one size. A missing prop, or one
 * not above 0, gives null, and the badge keeps its own width.
 * @param {unknown} prop
 * @return {number | null}
 */
function fixedWidth(prop) {
  const width = Number(prop);
  return width > 0 ? width : null;
}

/**
 * Returns the space after the badge, in pixels. A finite `end_padding` prop of 0 or more sets it, for example 0 when
 * another button follows the badge. Otherwise the space is the bar's end padding.
 * @param {unknown} prop
 */
function endPadding(prop) {
  const padding = Number(prop);
  return Number.isFinite(padding) && padding >= 0 ? padding : Size.BAR_END_PADDING;
}
