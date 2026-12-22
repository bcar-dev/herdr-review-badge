export const CHECKING = "Checking for reviews";
export const NOTHING_WAITING = "No review waiting";
export const OPEN_REVIEWS = "Click to open Pull/Merge requests";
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
