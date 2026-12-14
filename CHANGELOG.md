# Changelog

## 2026-12-12

### Changed

- The code is split into small modules by concern, and every code comment is a JSDoc block. The badge works as before.
- Tests: every file of the mod is fully covered, preview and layout props included, and `pnpm coverage` shows it. CI
  fails when coverage drops under 98 % of lines, branches or functions, instead of 95 % of lines and 90 % of branches
  and functions.

## 2026-12-11

### Changed

- CI installs Herdr's latest release and type-checks and tests against the `gpui-kit.d.ts` it writes. The repository
  no longer keeps a copy in `vendor/herdr/`. Herdr's check of the mod now fails the run.

## 2026-12-03

### Changed

- The badge matches the Files and Changes buttons of Herdr 0.1.19's tab bar: 28 px high, 7 px corners, 9 px padding,
  12.5 px text. It sits in the bar's bottom 35 px, so it lines up with them. The block no longer draws a bottom border.
- `vendor/herdr/gpui-kit.d.ts` comes from Herdr 0.1.19.
- The dot is a 16 px solid circle with a soft glare. While reviews wait, the dot stays still and a wider glow around
  it fades out completely and back every 5 seconds.
- The tooltip opens after 0.75 s instead of 0.5 s.
- The badge sizes its block to its own width and 8 px more, so it touches the button before it and ends where the
  terminal sheet below ends. Its block's id must be `review-badge`.

## 2026-12-02

### Added

- A top-bar badge for the GitHub pull requests and GitLab merge requests waiting for your review: orange with a count
  while reviews wait, green when none does, grey when it cannot tell. A click opens the waiting requests.
