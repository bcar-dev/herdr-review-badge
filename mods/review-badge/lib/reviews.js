import { BadgeState } from "../enums.js";
import * as messages from "../messages.js";

/** A click passes these addresses to the system, which would also open files and apps. */
const WEB_ADDRESS = /^https:\/\//i;

const AnswerField = Object.freeze({ ERROR: "error", MISSING: "missing", REVIEWS: "reviews" });

/**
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
 * @param {Site} site
 * @param {CommandResult} result
 */
function failure(site, result) {
  const firstLine = result.stderr.trim()
    .split(messages.LINE_BREAK)[0];
  return firstLine || messages.endedWith(site.command, result.code);
}

/**
 * A missing tool means that the user does not use the site, so it is not an error.
 * @param {Site} site
 * @return {SiteAnswer}
 */
export function notInstalled(site) {
  return { site: site.name, command: site.command, missing: true };
}

/**
 * A waiting review makes the state waiting even when a site failed, so one site still shows while the other is down.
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
 * The summary is null until the sites first answer.
 * @param {Summary | null} summary
 * @return {summary is Summary & { state: typeof BadgeState.WAITING }}
 */
export function pressOpensReviews(summary) {
  return summary?.state === BadgeState.WAITING;
}
