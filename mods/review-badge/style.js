import { BadgeState } from "./enums.js";

/**
 * All sizes are in pixels. The badge copies the height, padding, corners and text of the Files and Changes buttons in
 * Herdr's tab bar. It sits in a band BAND pixels high along the bottom of the bar.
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

/**
 * The tooltip card's sizes are in pixels. RULE is the thickness of the line under the card's first line. RULE_GAP is
 * the space above and below that line.
 */
export const Tooltip = Object.freeze({ PADDING_X: 9, PADDING_Y: 6, RADIUS: 8, TEXT: 12, RULE: 1, RULE_GAP: 4 });

/**
 * Each state has the same dot color in every theme. A state missing here takes the theme's muted color.
 * @type {Readonly<Partial<Record<BadgeState, Color>>>}
 */
export const DOT_COLORS = Object.freeze({
  [BadgeState.WAITING]: "#ff9f0a",
  [BadgeState.CLEAR]: "#30d158",
});

/**
 * The halo is rings of the dot's color, one every STEP pixels past the dot's edge, out to GLARE_REACH or GLOW_REACH
 * pixels. ALPHA is the rings' opacity, 10 percent, written as a hexadecimal alpha. Where the rings overlap, their
 * color adds up, so the halo is strongest at the dot and fades outward. Herdr has no radial gradient or colored shadow
 * that could draw the halo in one element.
 */
export const Halo = Object.freeze({ ALPHA: "1a", GLARE_REACH: 3, GLOW_REACH: 5, STEP: 1 });

/** A color's "#rrggbb" part has this length. A ring keeps that part of the dot's color and adds ALPHA. */
export const HEX_RGB_LENGTH = "#rrggbb".length;

/** The glow's opacity loops from 0 to 1 and back while reviews wait, over a period of 5,000 milliseconds. */
export const PULSE = Object.freeze({ from: 0, to: 1, period: 5_000 });
