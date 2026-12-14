import { props } from "herdr";
import { Size } from "./style.js";

/**
 * Returns the props of the badge's block in the layout. Herdr types them as any, and the layout may leave each one out.
 * @return {BlockProps}
 */
function blockProps() {
  return /** @type {BlockProps} */ (props() ?? {});
}

/** Tells whether the block's props have `preview: true`, which asks for the made-up reviews. */
export function isPreview() {
  return blockProps().preview === true;
}

/**
 * Returns the `width` prop as a number. It sets the badge's width, so the top bar's buttons can share one size. The
 * number is NaN when the prop is missing.
 */
export function fixedWidth() {
  return Number(blockProps().width);
}

/**
 * Returns the space after the badge, in pixels. A finite `end_padding` prop of 0 or more sets it, for example 0 when
 * another button follows the badge. Otherwise the space is the bar's end padding.
 */
export function endPadding() {
  const padding = Number(blockProps().end_padding);
  return Number.isFinite(padding) && padding >= 0 ? padding : Size.BAR_END_PADDING;
}
