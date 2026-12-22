import { SITES } from "../sites.js";

const [GITHUB, GITLAB] = SITES;

/** @type {readonly SiteAnswer[]} */
export const SAMPLE_ANSWERS = Object.freeze([
  { site: GITHUB.name, reviews: [
    { title: "Show the time left on running pipelines", url: "https://github.com/example/app/pull/214" },
    { title: "Cache the search answers for a minute", url: "https://github.com/example/app/pull/209" },
  ] },
  { site: GITLAB.name, reviews: [
    { title: "Export invoices by store", url: "https://gitlab.com/example/billing/-/merge_requests/88" },
  ] },
]);
