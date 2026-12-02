import { BadgeState } from "../enums.js";
import * as messages from "../messages.js";

/** The only addresses a click hands to the system: a web page, never a file or an app */
const WEB_ADDRESS = /^https:\/\//i;

/**
 * @param {Site} site
 * @param {CommandResult} result
 * @return {SiteAnswer}
 */
export function readAnswer(site, result) {
  if (result.code !== 0) {
    const firstLine = result.stderr.trim()
      .split("\n")[0];
    return { site: site.name, error: firstLine || messages.endedWith(site.command, result.code) };
  }
  try {
    const reviews = site.read(JSON.parse(result.stdout)).filter((review) => WEB_ADDRESS.test(review.url));
    return { site: site.name, reviews };
  } catch {
    return { site: site.name, error: messages.unreadable(site.command) };
  }
}

/**
 * A site whose tool is not installed is one the user does not use
 * @param {Site} site
 * @return {SiteAnswer}
 */
export function notInstalled(site) {
  return { site: site.name, command: site.command, missing: true };
}

/**
 * Reviews waiting win over a failed site, so one site down still shows the other's reviews
 * @param {SiteAnswer[]} answers
 * @return {Summary}
 */
export function summarize(answers) {
  const missing = answers.flatMap((answer) => ("missing" in answer ? [answer.command] : []));
  if (missing.length === answers.length) {
    return { state: BadgeState.FAILED, reviews: [], tooltip: messages.installOneOf(missing) };
  }
  const reviews = answers.flatMap((answer) => ("reviews" in answer ? answer.reviews : []));
  const errors = answers.flatMap((answer) => ("error" in answer
    ? [messages.siteFailed(answer.site, answer.error)]
    : []));
  if (reviews.length > 0) {
    const lines = [messages.waiting(reviews.length), ...reviews.map(messages.reviewLine), ...errors];
    return { state: BadgeState.WAITING, reviews, tooltip: lines.join("\n") };
  }
  if (errors.length > 0) return { state: BadgeState.FAILED, reviews, tooltip: errors.join("\n") };
  return { state: BadgeState.CLEAR, reviews, tooltip: messages.NOTHING_WAITING };
}
