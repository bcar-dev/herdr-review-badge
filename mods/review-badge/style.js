import { BadgeState } from "./enums.js";

/** Pixels. The badge's height, padding and text match the top-bar buttons beside it */
export const Size = Object.freeze({
  BAR_END_PADDING: 10,
  BORDER: 1,
  DOT: 8,
  GAP: 6,
  GLOW: 16,
  HEIGHT: 26,
  PADDING: 8,
  TEXT: 12,
});

/**
 * Drawn whatever the theme. A state without a color uses the theme's muted color and no glow
 * @type {Readonly<Partial<Record<BadgeState, Color>>>}
 */
export const DOT_COLORS = Object.freeze({
  [BadgeState.WAITING]: "#ff9f0a",
  [BadgeState.CLEAR]: "#30d158",
});

/** The glow's opacity, as the hex alpha appended to the dot's color: 40 % */
export const GLOW_ALPHA = "66";

export const PULSE = Object.freeze({ from: 0.2, to: 1, period: 5_000 });
