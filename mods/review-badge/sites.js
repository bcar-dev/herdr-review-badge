import { REVIEWS_PER_SITE } from "./config.js";

/**
 * A submitted review takes a pull request off the list until the author asks again, and requests made to a team are
 * left out
 */
const GITHUB_SEARCH = "is:open is:pr draft:false archived:false user-review-requested:@me";

const GITLAB_QUERY = `{
  currentUser {
    reviewRequestedMergeRequests(state: opened, reviewState: UNREVIEWED, draft: false, first: ${REVIEWS_PER_SITE}) {
      nodes { title webUrl }
    }
  }
}`;

/** @type {readonly Site[]} */
export const SITES = Object.freeze([
  {
    name: "GitHub",
    command: "gh",
    args: [
      "api", "--method", "GET", "search/issues",
      "--raw-field", `q=${GITHUB_SEARCH}`,
      "--raw-field", `per_page=${REVIEWS_PER_SITE}`,
    ],
    /** @param {GitHubSearch} answer */
    read: (answer) => answer.items.map((item) => ({ title: item.title, url: item.html_url })),
  },
  {
    name: "GitLab",
    command: "glab",
    args: ["api", "graphql", "--raw-field", `query=${GITLAB_QUERY}`],
    /** @param {GitLabReviews} answer */
    read: (answer) => answer.data.currentUser.reviewRequestedMergeRequests.nodes
      .map((node) => ({ title: node.title, url: node.webUrl })),
  },
]);
