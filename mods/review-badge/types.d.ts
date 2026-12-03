// The shapes the mod's files pass around, for the checker only (jsconfig.json): Herdr never loads this file
// Everything here is global: nothing is imported or exported, so any file can name these types in its JSDoc comments

// Herdr's types that the mod's files name. They are named here, not imported by the files: Herdr takes an import of
// "gpui-kit" for a real one even in a comment, and writes gpui-kit.d.ts beside that file
type Context = import("gpui-kit").Context;
type AsyncContext = import("gpui-kit").AsyncContext;
type NativeElement = import("gpui-kit").NativeElement;

/** A color as Herdr's style methods take it: "#rrggbb" or "#rrggbbaa" */
type Color = import("gpui-kit").Color;

/**
 * The theme's colors the badge draws with. Herdr types its answer as any name, so the names are listed here: a
 * misspelled one fails the type check instead of drawing nothing
 */
type Theme = Record<"border" | "chrome" | "foreground" | "hover" | "muted" | "popover", Color>;

type BadgeState = import("./enums.js").BadgeState;

/** A pull or merge request waiting for the user's review */
interface Review {
  title: string;
  /** Always a web page (https), the only kind of address a click hands to the system */
  url: string;
}

/** What a program printed, and how it ended, as Herdr's `exec` answers */
interface CommandResult {
  code: number;
  stdout: string;
  stderr: string;
}

interface Site {
  name: string;
  command: string;
  args: string[];
  /**
   * An answer of another shape throws, which readAnswer reports as an answer it cannot read
   */
  read: (answer: any) => Review[];
}

interface GitHubSearch {
  items: { title: string; html_url: string }[];
}

interface GitLabReviews {
  data: { currentUser: { reviewRequestedMergeRequests: { nodes: { title: string; webUrl: string }[] } } };
}

type SiteAnswer =
  | { site: string; reviews: Review[] }
  | { site: string; error: string }
  | { site: string; command: string; missing: true };

interface Summary {
  state: BadgeState;
  reviews: Review[];
  tooltip: string;
}
