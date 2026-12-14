import { MOD } from "./config.js";

export const BadgeState = Object.freeze({ CLEAR: "clear", FAILED: "failed", WAITING: "waiting" });
/** @typedef {typeof BadgeState[keyof typeof BadgeState]} BadgeState */

export const Platform = Object.freeze({ LINUX: "linux", MAC: "macos", WINDOWS: "windows" });
/** @typedef {typeof Platform[keyof typeof Platform]} Platform */

/** A key sends these commands to the mod. A key bound to "review-badge.press" sends PRESS. */
export const Command = Object.freeze({ PRESS: "press" });

/** The mod runs these commands of Herdr. */
export const HerdrCommand = Object.freeze({ RESIZE_BLOCK: "layout.resize" });

/** The badge's elements have these ids, and the badge's own id is the mod's name. */
export const ElementId = Object.freeze({
  BADGE: MOD,
  DOT: `${MOD}-dot`,
  TOOLTIP: `${MOD}-tooltip`,
  TOOLTIP_RULE: `${MOD}-tooltip-rule`,
});

/** The mod animates these style properties. */
export const MotionProperty = Object.freeze({ OPACITY: "opacity" });

/** The badge listens to these pointer buttons. */
export const MouseButton = Object.freeze({ LEFT: "left" });

/** The mod posts notifications at these levels. */
export const NoteLevel = Object.freeze({ ERROR: "error" });
