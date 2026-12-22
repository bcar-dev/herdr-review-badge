# Review badge

A small badge at the right end of the top bar that tells you whether pull requests on GitHub or merge requests on
GitLab wait for your review. An orange dot with a count, in a glow that slowly comes and goes, means reviews wait; a
green dot with a still glare means none does. A click opens every waiting request in the browser.

![Review badge](preview.png)

## What you see

A block at the right end of the 46 px top bar, after the tab bar (and after any other top-bar button), as wide as the
badge and 8 px more: the badge touches the button before it, and the 8 px free at its right, the width of the layout's
`sheet-right-margin`, line its edge up with the terminal sheet's below it. The block is filled with the theme's chrome
color, with no border. The badge sits at its right end, centered in the bar's bottom 35 px, where the tab bar centers
its Files and Changes buttons. It looks like them: 28 px high, 7 px corners, 9 px padding a side, its parts 6 px apart,
12.5 px text in the theme's foreground color. Under the pointer it takes the theme's hover color.

Among other top-bar buttons, the layout can give the badge a fixed width, its dot and count centered, so the buttons
share one size, and can change the 8 px after it: 0 when another button follows the badge.

The badge holds a 16 px solid dot in a halo and, while reviews wait, their count. The halo is rings of the dot's color
at 10 % opacity, each 1 px wider than the last; where they overlap the color adds up, so the halo fades outward.

- **Reviews wait:** an orange dot (`#ff9f0a`) that stays still, in a glow of 5 rings, reaching 5 px past its edge. The
  glow's opacity swings from 0 to 1 and back every 5 seconds, ease-in-out: gone at the low point, full at the high
  point. The count follows the dot ("4").
- **None waits:** a green dot (`#30d158`) in a still glare of 3 rings, reaching 3 px past its edge. No count.
- **The badge cannot tell:** before the first answer, or when every site failed or no tool is installed. A dot in the
  theme's muted color, in the same still glare. No count.

After the pointer rests on the badge for 0.75 s, a tooltip card opens below it: 9 px padding a side and 6 px above and
below, 8 px corners, the theme's background color (the color of Herdr's own tooltips), a 1 px border in the theme's
border color, a medium shadow, 12 px text in the foreground color, one line each. It says:

- before the first answer: "Checking for reviews"
- reviews wait: "Click to open Pull/Merge requests", then a 1 px rule in the theme's border color with 4 px above and
  below it, then "4 reviews waiting" ("1 review waiting" for one), then one line per request, "• " and its title, then
  one line per site that failed
- none waits: "No review waiting"
- a site failed and none waits: one line per failed site, "GitHub: " or "GitLab: " and the first line its tool printed
  on stderr, or "gh ended with code 2" when it printed nothing, or "glab gave an answer the badge cannot read"
- no tool installed: "Install gh or glab"

## How it behaves

- It asks both sites when it starts and every minute after, through their command-line tools, so it never sees a
  token. A tool that is not installed means the person does not use that site: the badge leaves it out.
- **GitHub** counts open pull requests, not drafts, where someone asked the person for a review by name. Submitting a
  review takes a pull request off the list until the author asks again. A plain comment outside a review does not, and
  requests made to one of the person's teams do not count.
- **GitLab** counts open merge requests, not drafts, where the person is a reviewer who has not reviewed yet.
  Re-requesting the review puts a merge request back.
- Orange wins over a failed site: one site down still shows the other's reviews, and the tooltip names the failure.
- A click while reviews wait opens every one of them in the browser, one tab each. A click in any other state checks
  again at once. When the browser cannot be reached, a notification says "Could not open <url>".
- A key bound to `review-badge.press` in `keys.json` does what a click does. The mod ships no key.
- When the count changes the badge's width, its block resizes to match, so the badge keeps touching the button before
  it and its right edge stays in line with the terminal sheet's.
- A preview (`"preview": true` in the block's props) shows three made-up requests, two on GitHub and one on GitLab:
  an orange dot, the count 3 and their titles in the tooltip. It asks no site, and a click or the key opens nothing.
- A press on the badge never drags the window, though the block around it does.
- Nothing moves but the waiting glow; a new request only changes the count.

## Built from

**The layout.** The badge is one block in the person's layout; it ships no layout and no keys. Shipped layouts are
read-only, so work in a clone (`herdr-app do layout.clone '{"name":"main","as":"main-badge"}'`). In Herdr 0.1.19's
`main`, the tab bar is the block `tabs` (`sheet-tabs`, 46 px, `window_drag`) at the top of the `work` column. Replace it
with a row `top` (`"size": { "px": 46 }`, `"resizable": false`) holding `tabs` (`"size": { "weight": 1 }`,
`window_drag`) and the badge's block. If the layout already has such a row, add the badge's block at its end. Its id
must be `review-badge`: the badge resizes the block by that id, and the 56 px only hold until it does:

```json
{ "id": "review-badge", "type": "block", "content": { "mod": "review-badge" }, "size": { "px": 56 },
  "window_drag": true }
```

`content.props` takes three optional props, read once when the badge starts:

- `width`: the badge's width in px, its content centered. A missing value, or one not above 0, leaves the badge its own
  width.
- `end_padding`: the space after the badge in px, a finite number of 0 or more; anything else gives
  `Size.BAR_END_PADDING = 8`. Next to another button, `{ "width": 44, "end_padding": 0 }` lines them up.
- `preview`: `true` shows the made-up requests of `lib/samples.js` instead of asking the sites.

**The mod folder,** `mods/review-badge/`, plain JavaScript typed through JSDoc:

- `mod.json`: `{ "place": "none", "title": "Review badge" }`.
- `main.js`: the one `View` (`export default`). `init` reads the block's props. In a preview, it sums up the made-up
  answers and starts nothing else. Otherwise, unless `checking()`, it asks the sites, sets `context.timer.every` to
  `REFRESH_EVERY_MS = 60_000` and spawns a loop on `nextCommand()` that presses the badge on `"press"`. `render()`
  draws the block and the badge. The badge's id is the folder's name, `MOD = "review-badge"`. The badge's
  `on_size_change` divides its width by `settings().zoom` (it reports window pixels; a missing zoom counts as 1), adds
  the end padding and, when that changes, runs `layout.resize` on the block `MOD` with `run`.
- `ask.js` runs each site's tool and reads its answer. `browser.js` opens the requests. `props.js`: `readProps()`
  gives the block's props as `{ preview, width, endPadding }`, with `props()` taken as `{}` when the layout gives none.
  `draw/` holds the drawing, one file each for the block, the badge, the dot with its halo and the tooltip card.
- `sites.js`: the two sites as `{ name, command, args, read }`, `read` taking the parsed JSON and returning
  `{ title, url }` for each request. At most `REVIEWS_PER_SITE = 50` requests a site.
- `lib/reviews.js`: free of Herdr. `readAnswer(site, result)` turns a tool's exit code and output into the site's
  requests or its error, keeping only `https://` addresses; `notInstalled(site)`; `summarize(answers)` gives the
  state, the requests and the tooltip; `pressOpensReviews(summary)` tells whether a press opens the requests, which it
  does while they wait. `lib/samples.js`: `SAMPLE_ANSWERS`, the made-up answers of a preview.
- `messages.js` holds every text above. `style.js` holds the sizes (`Size.BAND = 35`, `Size.HEIGHT = 28`,
  `Size.PADDING = 9`, `Size.RADIUS = 7`, `Size.GAP = 6`, `Size.TEXT = 12.5`, `Size.DOT = 16`,
  `Size.BAR_END_PADDING = 8`), the tooltip card's box (`Tooltip.PADDING_X = 9`, `Tooltip.PADDING_Y = 6`,
  `Tooltip.RADIUS = 8`, `Tooltip.TEXT = 12`) and its rule (`Tooltip.RULE = 1`, `Tooltip.RULE_GAP = 4`), the two colors
  by state (`DOT_COLORS`), the halo (`Halo.ALPHA = "1a"`, `Halo.STEP = 1`, `Halo.GLARE_REACH = 3`,
  `Halo.GLOW_REACH = 5`) and the pulse (`PULSE`). `config.js` holds the timings, the limit and the openers
  (`Opener.LINUX = "xdg-open"`, `Opener.OTHER = "open"`). `enums.js` holds the states (`clear`, `failed`, `waiting`),
  the `linux` platform, the `press` command, Herdr's `layout.resize` and the element ids (`review-badge`,
  `review-badge-dot`, `review-badge-tooltip`, `review-badge-tooltip-rule`). `types.d.ts` holds the shapes.

**The programs it runs,** with `exec` from `herdr`. Through them it reaches api.github.com and gitlab.com.

- GitHub: `gh api --method GET search/issues --raw-field "q=is:open is:pr draft:false archived:false
  user-review-requested:@me" --raw-field per_page=50`. Each of `items` gives `title` and `html_url`.
- GitLab: `glab api graphql --raw-field query=<query>`, the query being
  `{ currentUser { reviewRequestedMergeRequests(state: opened, reviewState: UNREVIEWED, draft: false, first: 50) {
  nodes { title webUrl } } } }`. Each of `data.currentUser.reviewRequestedMergeRequests.nodes` gives `title` and
  `webUrl`.
- The browser: `open <url>` on macOS, `xdg-open <url>` on Linux (`window().platform`).

**From Herdr:** `exec`, `run`, `notify`, `nextCommand`, `checking`, `props`, `settings`, `theme` and `window` from
`herdr`; `View` and `div` from `gpui-kit`; `h_flex`, `v_flex` and `HoverCard` from `gpui-base`; `context.spawn`,
`context.timer.every`, `context.notify`, `context.stop_propagation`. The dot is a 16 px `relative()` box holding the
halo, then the dot itself (`absolute()`, `inset_0()`, `rounded_full()`). The halo is an `absolute()`, `inset_0()` box of
rings, each `absolute()` at `top(-n)` and `left(-n)`, `size(16 + 2n)`, `rounded_full()`; the waiting one pulses with
`loop("opacity", { from: 0, to: 1, period: 5000 })`. The badge is the `trigger` of a `HoverCard` with
`open_delay(TOOLTIP_DELAY_MS)`, `TOOLTIP_DELAY_MS = 750`, and the card is its `content`, a `v_flex` painted with
`bg(theme.background)`. No icons or images.

## Watch out

- **Center the badge in the bar's bottom 35 px, not in the whole block.** Herdr's tab bar draws its buttons there, so a
  badge centered in the 46 px block sits 5 px higher than Files and Changes.
- **Herdr draws no radial gradient or colored shadow.** A soft halo is stacked rings of a faint color; one
  translucent circle reads as a flat disc.
- **Pulse the halo, not the dot.** An opacity loop on the dot makes the dot itself vanish.
- **Write `mod.json` before `main.js`.** Herdr docks a new mod folder the first time it sees it; without
  `"place": "none"` it adds a fixed copy to the layout's root.
- **A missing program rejects `exec`; a failing one resolves** with a nonzero code. Treat the rejection as "not
  installed" and leave the site out, or a person with one tool installed never sees green. Keep an installed tool that
  fails (signed out, offline) as a failure: grey, with its error in the tooltip.
- **Open only `https://` addresses.** The addresses come from the sites' answers and go to `open`, which also opens
  files and apps.
- **`review-requested:@me` also matches requests to the person's teams.** `user-review-requested:@me` matches only
  requests by name, which is what the badge counts.
- **The block drags the window** (`window_drag`), so the badge stops its own `on_mouse_down("left")`, or a click
  starts a drag instead.
- **Herdr's `tooltip()` always opens after half a second.** For a longer wait, draw the tooltip as the content of a
  `HoverCard` and set its `open_delay`. A `HoverCard` draws nothing of its own, so the card needs its own box.
- **Start nothing while `checking()` is true,** or the work outlives `herdr-app check`. A preview starts nothing
  either: its made-up addresses must never reach the browser.
- **`props()` may be null and `settings().zoom` may be missing.** Read the props as `{}` and the zoom as 1, or the
  block's width turns into NaN.
- **Herdr does not watch a linked mod folder.** After a change, touch its link in `mods/` to reload it.
- **Limits:** 50 requests a site; no Windows opener, so a click there only shows "Could not open <url>"; the tooltip's
  titles cannot be clicked one by one.
- **It assumes** `gh` signed in to github.com and `glab` signed in to gitlab.com, as the person uses them.

## Done when

- `herdr-app check mods/review-badge` passes.
- In Herdr 0.1.19's `main`, the badge sits level with the tab bar's Files and Changes buttons.
- With requests waiting, the badge shows an orange dot and the count that the two commands above return together,
  and the dot stays still while its glow fades out completely and back every 5 seconds.
- With none waiting, the dot is green in a still glare, and no count shows; grey has the same still glare.
- With `gh` missing and nothing waiting on GitLab, the dot is green; with both tools missing, it is grey and the
  tooltip says "Install gh or glab".
- Resting the pointer on the badge opens the tooltip card after 0.75 s, not before. While orange, the card starts with
  "Click to open Pull/Merge requests" above a rule.
- A click while orange opens each request in its own browser tab; a click while green or grey asks the sites again.
  A key bound to `review-badge.press` does the same.
- With `"width": 44` the badge is 44 px wide, its dot and count centered; with `"end_padding": 0` its block ends at
  the badge's right edge.
- With `"preview": true` the badge shows an orange dot and 3, runs no program, and a click opens nothing.
- Pressing and dragging on the badge does not move the window; dragging on the block beside it does.
- A review requested from the person shows in the count within a minute, and submitting the review removes it
  within a minute.
