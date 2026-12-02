# Changelog

## 2026-12-02

### Added

- A top-bar badge for the pull requests on GitHub and the merge requests on GitLab that wait for your review. An orange
  dot and a count show while reviews wait, with a glow that brightens and fades every 5 seconds. A green dot with a
  steady glow shows when none waits, and a grey one while the badge cannot tell. A click opens every waiting request in
  the browser; with none waiting, it checks again. The badge checks every minute through `gh` and `glab`.

- `RECIPE.md`, the brief another agent builds the badge from, and `preview.png`, for herdr.dev/mods.

### Changed

- The badge leaves out a site whose command-line tool is not installed, so a user of one site still sees green.
- Each kind of content has its own file: the tooltip's and notes' text in `messages.js`, the sites' commands and
  queries in `sites.js`, sizes and colors in `style.js`, timings and limits in `config.js`, closed sets in `enums.js`,
  and shared shapes in `types.d.ts`.
- Tests drive the badge in a stand-in for Herdr, which refuses the element methods Herdr lacks.
  `pnpm run typecheck` checks the mod and the tests, `pnpm lint` runs ESLint, and CI runs both, `pnpm audit`, and the
  tests with coverage floors of 95 % of lines and 90 % of branches and functions. A second job, allowed to fail, loads
  the mod in a real Herdr.
- Comments keep only what the code cannot show: why a value or a check is there.
