import { BadgeState } from "../enums.js";
import * as messages from "../messages.js";

/** Matches the only addresses that a click passes to the system, which are web pages, never files or apps. */
const WEB_ADDRESS = /^https:\/\//i;

/** These fields tell the kinds of SiteAnswer apart. */
const AnswerField = Object.freeze({ ERROR: "error", MISSING: "missing", REVIEWS: "reviews" });

/**
 * Turns a tool's exit code and output into the site's reviews, or into its error.
 * @param {Site} site
 * @param {CommandResult} result
 * @return {SiteAnswer}
 */
export function readAnswer(site, result) {
  if (result.code !== 0) return { site: site.name, error: failure(site, result) };
  try {
    const reviews = site.read(JSON.parse(result.stdout)).filter((review) => WEB_ADDRESS.test(review.url));
    return { site: site.name, reviews };
  } catch {
    return { site: site.name, error: messages.unreadable(site.command) };
  }
}

/**
 * Returns the first line that a failed tool printed on standard error, or its exit code when it printed nothing.
 * @param {Site} site
 * @param {CommandResult} result
 */
function failure(site, result) {
  const firstLine = result.stderr.trim()
    .split(messages.LINE_BREAK)[0];
  return firstLine || messages.endedWith(site.command, result.code);
}

/**
 * Marks a site whose tool is not installed. The user does not use such a site, so the badge leaves it out.
 * @param {Site} site
 * @return {SiteAnswer}
 */
export function notInstalled(site) {
  return { site: site.name, command: site.command, missing: true };
}

/**
 * Combines the sites' answers into the badge's state, the waiting reviews and the tooltip's text. A waiting review
 * makes the state waiting even when a site failed, so the badge still shows the reviews of one site while the other is
 * down.
 * @param {readonly SiteAnswer[]} answers
 * @return {Summary}
 */
export function summarize(answers) {
  const missing = answers.flatMap((answer) => (AnswerField.MISSING in answer ? [answer.command] : []));
  if (missing.length === answers.length) {
    return { state: BadgeState.FAILED, reviews: [], tooltip: messages.installOneOf(missing) };
  }
  const reviews = answers.flatMap((answer) => (AnswerField.REVIEWS in answer ? answer.reviews : []));
  const errors = answers.flatMap((answer) => (AnswerField.ERROR in answer
    ? [messages.siteFailed(answer.site, answer.error)]
    : []));
  if (reviews.length > 0) {
    const lines = [messages.waiting(reviews.length), ...reviews.map(messages.reviewLine), ...errors];
    return { state: BadgeState.WAITING, reviews, tooltip: lines.join(messages.LINE_BREAK) };
  }
  if (errors.length > 0) return { state: BadgeState.FAILED, reviews, tooltip: errors.join(messages.LINE_BREAK) };
  return { state: BadgeState.CLEAR, reviews, tooltip: messages.NOTHING_WAITING };
}

/**
 * Tells whether a press on the badge opens the reviews, which it does while they wait. The tooltip then says so. In any
 * other state, a press asks the sites again. The summary is null until the sites first answer.
 * @param {Summary | null} summary
 * @return {summary is Summary & { state: typeof BadgeState.WAITING }}
 */
export function pressOpensReviews(summary) {
  return summary?.state === BadgeState.WAITING;
}
