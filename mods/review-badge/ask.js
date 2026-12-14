import { exec } from "herdr";
import { notInstalled, readAnswer } from "./lib/reviews.js";
import { SITES } from "./sites.js";

/**
 * Asks every site at once for the reviews that wait.
 * @return {Promise<SiteAnswer[]>}
 */
export function askSites() {
  return Promise.all(SITES.map(askSite));
}

/**
 * Runs the site's tool and reads its answer. Herdr's `exec` rejects when the tool is not installed, and resolves with a
 * code other than 0 when the tool fails.
 * @param {Site} site
 * @return {Promise<SiteAnswer>}
 */
function askSite(site) {
  return exec(site.command, site.args)
    .then((result) => readAnswer(site, result), () => notInstalled(site));
}
