# herdr-review-badge

A [Herdr](https://herdr.dev) mod that adds a small badge to the top bar. The badge shows whether pull requests on
GitHub or merge requests on GitLab wait for your review.

![Review badge](preview.png)

- An orange dot with a count means reviews wait for you. Its glow comes and goes every 5 seconds.
- A green dot means none waits.
- A grey dot means the badge cannot tell yet, a site failed to answer, or neither `gh` nor `glab` is installed. Hover
  it to see why.

Click the badge to open every waiting request in your browser. When nothing waits, a click checks again. The badge
checks every minute on its own, and its tooltip lists the waiting requests' titles, under "Click to open Pull/Merge
requests" and a rule. A key bound to `review-badge.press` in your `keys.json`, in the `global` section for instance,
does what a click does; the mod binds no key itself.

## What counts as waiting

On GitHub, the badge counts open pull requests, not drafts, where someone asked you for a review by name. Submitting a
review takes a pull request off the list until the author asks you again. A comment outside a review leaves it on the
list. A request made to one of your teams does not count.

On GitLab, the badge counts open merge requests, not drafts, where you are a reviewer who has not reviewed yet.
Re-requesting your review puts a merge request back on the list.

The badge shows at most 50 requests per site.

## Install

Ask the coding agent in a Herdr terminal (Claude Code, Codex) to add the mod from this repository. It copies
`mods/review-badge` into your Herdr folder and adds the badge's block to your layout. [RECIPE.md](RECIPE.md) is the
brief to build the badge from scratch. To install by hand, follow the steps below.

The badge asks each site through its command-line tool, so it never sees a token. Install the tool of each site you
use, and sign in:

```sh
gh auth login     # GitHub
glab auth login   # GitLab
```

The badge leaves out a site whose tool is not installed.

Link the mod into your Herdr folder, once:

```sh
pnpm run link
```

Then add its block to the top bar of your layout (`layouts/<name>.json` in your Herdr folder), in the `top` row. To
place it right of another button in that row, put it after that button's block, and size that block to the button's
width so the button and the badge touch, as Files and Changes do. Keep the id `review-badge`: the badge sizes its block
to its own width, so it ends where the terminal sheet below ends. Herdr's own `main` layout has no `top` row. Clone
`main` and wrap its `tabs` block in a `top` row, as "The layout" in the [recipe](RECIPE.md) shows.
The badge is styled for Herdr 0.1.19's tab bar and lines up with its Files and Changes buttons.

```json
{ "id": "review-badge", "type": "block", "content": { "mod": "review-badge" }, "size": { "px": 56 },
  "window_drag": true }
```

Two props fit it among other top-bar buttons: `width` gives the badge a fixed width, so the buttons share one size, and
`end_padding` sets the space after it (8 px by default, the bar's end; `0` when another button follows it).
`preview: true` draws three made-up reviews instead of yours, for a screenshot or a demo: the badge then reads nothing,
and a click opens nothing.

The badge uses `open` to reach the browser on macOS and `xdg-open` on Linux. Only macOS is tested.

## Development

The mod is plain JavaScript typed through JSDoc. `types.d.ts` declares the shapes, JSDoc comments name them, and the
TypeScript compiler checks every file. The tests need Node 26 or later and no packages. They reach every line, branch
and function of the mod. TypeScript, ESLint and ESLint's
stylistic plugin are dev dependencies. pnpm installs them and waits ten days before taking a new release, except for
the packages `pnpm-workspace.yaml` exempts.

```sh
pnpm install        # once: TypeScript and ESLint, for the two checks below
pnpm test           # unit tests, and the badge driven in a stand-in for Herdr
pnpm coverage       # the same tests, then how much of each file of the mod they run; fails under 98 %
pnpm run typecheck  # the strict check of the mod, then a lighter check of the tests; needs gpui-kit.d.ts, which
                    # Herdr writes into the mod's folder
pnpm run lint       # ESLint
pnpm run check      # Herdr's own check of the mod
pnpm run reload     # make Herdr load your changes
pnpm run shot       # save a picture of Herdr's window in .scratch/
```

Herdr does not watch a linked folder, so run `pnpm run reload` after each change. When Herdr is installed, the
stand-in reads its `gpui-kit.d.ts` and fails on any element method Herdr lacks.

```
mods/review-badge/
  mod.json         the mod's title, and "place": "none" so Herdr does not dock it on its own
  main.js          the view, which asks every minute, answers a click or a key and sizes its block
  ask.js           runs each site's tool and reads its answer
  browser.js       opens the waiting requests in the browser
  props.js         reads the block's props once: preview, width and end_padding
  draw/block.js    the block, with the badge at its right end
  draw/badge.js    the badge, with the dot and the count, and its tooltip card
  draw/dot.js      the dot and its halo
  draw/tooltip.js  the tooltip card
  sites.js         everything that names GitHub or GitLab: the commands, the queries, where an answer keeps a request
  lib/reviews.js   how the badge reads an answer and sums the answers up; free of Herdr
  lib/samples.js   the made-up reviews that `preview: true` shows
  messages.js      every text the badge shows
  style.js         sizes, colors, the halo, the pulse and the tooltip card's box
  config.js        timings and limits, and the program that opens the browser
  enums.js         the closed sets of strings the files pass around
  types.d.ts       the shapes the files pass around, for the type check
tests/
  host/            the stand-in for Herdr
  unit/            tests of lib/ and the sites, of the repository's style, of how its files import each other, and of
                   the constants RECIPE.md names
  parts/           the badge: what it draws, its props and preview, and what a click or a key does
  coverage.sh      the tests with coverage, failing under 98 % of the mod's lines, branches or functions
```

CI (`.github/workflows/test.yml`) installs Herdr's latest release and runs its check first, which writes
`gpui-kit.d.ts` into the mod's folder. The linter, the type check, `pnpm audit` and the tests then run. The type check
and the tests use that file, so they follow each Herdr release, and the tests fail when the mod's coverage drops under
98 % of its lines, branches or functions. Dependabot proposes updates of the actions and the dev dependencies once a
week, none younger than ten days (`.github/dependabot.yml`).

The [changelog](CHANGELOG.md) lists what changed. The version in `package.json` is the date of the latest changelog
entry.

## License

[MIT](LICENSE).
