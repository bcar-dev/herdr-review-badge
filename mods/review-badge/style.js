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
 * Rings around the dot, 1 px wider each, of the dot's color at this hex alpha (10 %). Where they overlap the color adds
 * up, so the halo fades outward: Herdr draws no radial gradient or blur. The waiting glow reaches further than the
 * glare
 */
export const Halo = Object.freeze({ ALPHA: "1a", GLARE_REACH: 3, GLOW_REACH: 5, STEP: 1 });

/** The waiting glow fades out completely, then back to its full strength; the dot stays still */
export const PULSE = Object.freeze({ from: 0, to: 1, period: 5_000 });
