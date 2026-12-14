export const CHECKING = "Checking for reviews";
export const NOTHING_WAITING = "No review waiting";
/** The card starts with this line while reviews wait. It says what a click on the badge does. */
export const OPEN_REVIEWS = "Click to open Pull/Merge requests";
/** Separates the lines of the tooltip, and the lines that a tool prints. */
export const LINE_BREAK = "\n";

/** @param {number} count */
export function waiting(count) {
  return count === 1 ? "1 review waiting" : `${count} reviews waiting`;
}

/** @param {Review} review */
export function reviewLine(review) {
  return `• ${review.title}`;
}

/**
 * @param {string} site
 * @param {string} error
 */
export function siteFailed(site, error) {
  return `${site}: ${error}`;
}

/** @param {string[]} commands */
export function installOneOf(commands) {
  return `Install ${commands.join(" or ")}`;
}

/**
 * @param {string} command
 * @param {number} code
 */
export function endedWith(command, code) {
  return `${command} ended with code ${code}`;
}

/** @param {string} command */
export function unreadable(command) {
  return `${command} gave an answer the badge cannot read`;
}

/** @param {string} address */
export function couldNotOpen(address) {
  return `Could not open ${address}`;
}
