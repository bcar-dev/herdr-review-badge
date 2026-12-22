import { MOD } from "./config.js";

export const BadgeState = Object.freeze({ CLEAR: "clear", FAILED: "failed", WAITING: "waiting" });
/** @typedef {typeof BadgeState[keyof typeof BadgeState]} BadgeState */

export const Platform = Object.freeze({ LINUX: "linux" });

/** A key bound to "review-badge.press" in keys.json sends PRESS. */
export const Command = Object.freeze({ PRESS: "press" });

export const HerdrCommand = Object.freeze({ RESIZE_BLOCK: "layout.resize" });

export const ElementId = Object.freeze({
  BADGE: MOD,
  DOT: `${MOD}-dot`,
  TOOLTIP: `${MOD}-tooltip`,
  TOOLTIP_RULE: `${MOD}-tooltip-rule`,
});

export const MotionProperty = Object.freeze({ OPACITY: "opacity" });

export const MouseButton = Object.freeze({ LEFT: "left" });

export const NoteLevel = Object.freeze({ ERROR: "error" });
