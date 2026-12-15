import { SITES } from "../sites.js";

const [GITHUB, GITLAB] = SITES;

/**
 * These are made-up answers from GitHub and GitLab, in the shape readAnswer returns. The badge shows them in place of
 * the real reviews when its block's props have `preview: true`, for a screenshot or a demo. The badge then reads
 * nothing, and a click opens nothing.
 * @type {readonly SiteAnswer[]}
 */
export const SAMPLE_ANSWERS = Object.freeze([
  { site: GITHUB.name, reviews: [
    { title: "Show the time left on running pipelines", url: "https://github.com/example/app/pull/214" },
    { title: "Cache the search answers for a minute", url: "https://github.com/example/app/pull/209" },
  ] },
  { site: GITLAB.name, reviews: [
    { title: "Export invoices by store", url: "https://gitlab.com/example/billing/-/merge_requests/88" },
  ] },
]);
