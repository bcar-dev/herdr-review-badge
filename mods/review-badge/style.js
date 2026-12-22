import { BadgeState } from "./enums.js";

/**
 * The badge copies the height, padding, corners and text of the Files and Changes buttons in Herdr's tab bar, which
 * sit in a band BAND pixels high along the bottom of the bar.
 */
export const Size = Object.freeze({
  BAND: 35,
  BAR_END_PADDING: 8,
  /** A Lucide icon set at 19.2 pixels draws 16 pixels, since it fills 20 of its 24 units. The dot has that size. */
  DOT: 16,
  GAP: 6,
  HEIGHT: 28,
  PADDING: 9,
  RADIUS: 7,
  TEXT: 12.5,
});

export const Tooltip = Object.freeze({ PADDING_X: 9, PADDING_Y: 6, RADIUS: 8, TEXT: 12, RULE: 1, RULE_GAP: 4 });

/** @type {Readonly<Partial<Record<BadgeState, Color>>>} */
export const DOT_COLORS = Object.freeze({
  [BadgeState.WAITING]: "#ff9f0a",
  [BadgeState.CLEAR]: "#30d158",
});

/**
 * Herdr has no radial gradient or colored shadow, so the halo is stacked rings of a faint color, which adds up where
 * they overlap.
 */
export const Halo = Object.freeze({ ALPHA: "1a", GLARE_REACH: 3, GLOW_REACH: 5, STEP: 1 });

export const HEX_RGB_LENGTH = "#rrggbb".length;

export const PULSE = Object.freeze({ from: 0, to: 1, period: 5_000 });
