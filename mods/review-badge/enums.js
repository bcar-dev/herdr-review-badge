export const BadgeState = Object.freeze({ CLEAR: "clear", FAILED: "failed", WAITING: "waiting" });
/** @typedef {typeof BadgeState[keyof typeof BadgeState]} BadgeState */

/** The systems Herdr reports in `window().platform` */
export const Platform = Object.freeze({ LINUX: "linux", MAC: "macos", WINDOWS: "windows" });
/** @typedef {typeof Platform[keyof typeof Platform]} Platform */
