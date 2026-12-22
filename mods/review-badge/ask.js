import { exec } from "herdr";
import { notInstalled, readAnswer } from "./lib/reviews.js";
import { SITES } from "./sites.js";

export function askSites() {
  return Promise.all(SITES.map(askSite));
}

/**
 * Herdr's `exec` rejects when the tool is not installed, and resolves with a code other than 0 when the tool fails.
 * @param {Site} site
 * @return {Promise<SiteAnswer>}
 */
function askSite(site) {
  return exec(site.command, site.args)
    .then((result) => readAnswer(site, result), () => notInstalled(site));
}
