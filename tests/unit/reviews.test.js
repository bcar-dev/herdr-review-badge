import assert from "node:assert/strict";
import { it } from "node:test";
import { BadgeState } from "../../mods/review-badge/enums.js";
import { notInstalled, readAnswer, summarize } from "../../mods/review-badge/lib/reviews.js";
import { SITES } from "../../mods/review-badge/sites.js";

const [GITHUB, GITLAB] = SITES;
const GITHUB_PULL = "https://github.com/example/app/pull/7";
const GITLAB_MERGE = "https://gitlab.com/example/app/-/merge_requests/3";

/**
 * @param {unknown} answer
 * @return {CommandResult}
 */
function printed(answer) {
  return { code: 0, stdout: JSON.stringify(answer), stderr: "" };
}

it("reads GitHub's search answer", () => {
  const answer = printed({ items: [{ title: "Fix login", html_url: GITHUB_PULL }] });
  assert.deepEqual(readAnswer(GITHUB, answer), { site: "GitHub", reviews: [{ title: "Fix login", url: GITHUB_PULL }] });
});

it("reads GitLab's GraphQL answer", () => {
  const nodes = [{ title: "Add export", webUrl: GITLAB_MERGE }];
  const answer = printed({ data: { currentUser: { reviewRequestedMergeRequests: { nodes } } } });
  const reviews = [{ title: "Add export", url: GITLAB_MERGE }];
  assert.deepEqual(readAnswer(GITLAB, answer), { site: "GitLab", reviews });
});

it("drops an address that is not a web page, so a click never opens a file or an app", () => {
  const answer = printed({ items: [{ title: "Odd", html_url: "file:///etc/passwd" }] });
  assert.deepEqual(readAnswer(GITHUB, answer), { site: "GitHub", reviews: [] });
});

it("reports the first line of a failed command, or its code", () => {
  const failed = { code: 1, stdout: "", stderr: "To get started with GitHub CLI, please run:  gh auth login\nmore\n" };
  assert.deepEqual(readAnswer(GITHUB, failed), {
    site: "GitHub",
    error: "To get started with GitHub CLI, please run:  gh auth login",
  });
  assert.deepEqual(readAnswer(GITLAB, { code: 2, stdout: "", stderr: "" }), {
    site: "GitLab",
    error: "glab ended with code 2",
  });
});

it("reports an answer it cannot read", () => {
  assert.deepEqual(readAnswer(GITLAB, printed({ errors: [{ message: "boom" }], data: null })), {
    site: "GitLab",
    error: "glab gave an answer the badge cannot read",
  });
});

it("shows the reviews waiting, even when the other site failed", () => {
  const reviews = [{ title: "Add export", url: GITLAB_MERGE }, { title: "Fix import", url: GITLAB_MERGE }];
  const summary = summarize([{ site: "GitHub", error: "offline" }, { site: "GitLab", reviews }]);
  assert.equal(summary.state, BadgeState.WAITING);
  assert.equal(summary.tooltip, "2 reviews waiting\n• Add export\n• Fix import\nGitHub: offline");
});

it("is clear when every site answered with nothing, and failed when nothing waits but a site failed", () => {
  const clear = summarize([{ site: "GitHub", reviews: [] }, { site: "GitLab", reviews: [] }]);
  assert.deepEqual(clear, { state: BadgeState.CLEAR, reviews: [], tooltip: "No review waiting" });
  const failed = summarize([{ site: "GitHub", reviews: [] }, { site: "GitLab", error: "401 Unauthorized" }]);
  assert.deepEqual(failed, { state: BadgeState.FAILED, reviews: [], tooltip: "GitLab: 401 Unauthorized" });
});

it("leaves out a site whose tool is not installed, so a user of one site still sees green", () => {
  const summary = summarize([notInstalled(GITHUB), { site: "GitLab", reviews: [] }]);
  assert.deepEqual(summary, { state: BadgeState.CLEAR, reviews: [], tooltip: "No review waiting" });
});

it("asks for a tool when none is installed", () => {
  const summary = summarize(SITES.map(notInstalled));
  assert.deepEqual(summary, { state: BadgeState.FAILED, reviews: [], tooltip: "Install gh or glab" });
});

it("shows the made-up reviews of a preview as waiting, from both sites", async () => {
  const { SAMPLE_ANSWERS } = await import("../../mods/review-badge/lib/samples.js");
  const summary = summarize([...SAMPLE_ANSWERS]);
  assert.equal(summary.state, BadgeState.WAITING);
  assert.equal(summary.reviews.length, 3);
});
