import { BadgeState } from "./enums.js";

/** Pixels. The badge's height, padding and text match the top-bar buttons beside it */
export const Size = Object.freeze({
  BAR_END_PADDING: 10,
  BORDER: 1,
  DOT: 16,
  GAP: 6,
  HEIGHT: 26,
  PADDING: 8,
  TEXT: 12,
});

export const Tooltip = Object.freeze({ PADDING_X: 9, PADDING_Y: 6, RADIUS: 8 });

/**
 * Drawn whatever the theme. A state without a color uses the theme's muted color
 * @type {Readonly<Partial<Record<BadgeState, Color>>>}
 */
export const DOT_COLORS = Object.freeze({
  [BadgeState.WAITING]: "#ff9f0a",
  [BadgeState.CLEAR]: "#30d158",
});

/**
 * Rings of the dot's color at ALPHA (a hex alpha, 10 %), one every STEP pixels past the dot's edge, out to a reach.
 * Their overlap stacks the color near the dot and fades it outward. Herdr has no radial gradient or colored shadow that
 * would draw this in one element
 */
export const Halo = Object.freeze({ ALPHA: "1a", GLARE_REACH: 3, GLOW_REACH: 5, STEP: 1 });

export const PULSE = Object.freeze({ from: 0, to: 1, period: 5_000 });
