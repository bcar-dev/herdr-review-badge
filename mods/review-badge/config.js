/** The mod's name must equal the name of the mod's folder under Herdr's home. */
export const MOD = "review-badge";

export const REFRESH_EVERY_MS = 60_000;
export const TOOLTIP_DELAY_MS = 750;
export const REVIEWS_PER_SITE = 50;

/**
 * These programs open a web address in the browser. OTHER is the program of macOS, and the badge uses it on every
 * platform but Linux.
 */
export const Opener = Object.freeze({ LINUX: "xdg-open", OTHER: "open" });
