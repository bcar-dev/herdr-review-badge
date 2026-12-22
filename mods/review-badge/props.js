import { props } from "herdr";
import { Size } from "./style.js";

/**
 * Herdr types the props as any, and the layout may leave out each one or give it any type.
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
 * @param {unknown} prop
 * @return {number | null}
 */
function fixedWidth(prop) {
  const width = Number(prop);
  return width > 0 ? width : null;
}

/** @param {unknown} prop */
function endPadding(prop) {
  const padding = Number(prop);
  return Number.isFinite(padding) && padding >= 0 ? padding : Size.BAR_END_PADDING;
}
