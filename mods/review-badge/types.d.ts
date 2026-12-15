/**
 * Herdr's view context. The types here are global, since nothing in this file is imported or exported, so any file can
 * name them in its JSDoc comments. Herdr's own types are named here for the mod's files, which never import them.
 * Herdr takes an import of "gpui-kit" for a real one, even inside a comment, and then writes gpui-kit.d.ts beside the
 * file that has it.
 */
type Context = import("gpui-kit").Context;
type AsyncContext = import("gpui-kit").AsyncContext;
type NativeElement = import("gpui-kit").NativeElement;

/** Herdr's style methods take a color written "#rrggbb" or "#rrggbbaa". */
type Color = import("gpui-kit").Color;

/**
 * The badge draws with these colors of the theme. Herdr types the answer of `theme()` as a record with any string as
 * a key, so this type lists the names. A misspelled name then fails the type check instead of drawing nothing.
 */
type Theme = Record<"background" | "border" | "chrome" | "foreground" | "hover" | "muted", Color>;

type BadgeState = import("./enums.js").BadgeState;

/** Each Review is a pull or merge request that waits for the user's review. */
interface Review {
  title: string;
  /** The address of the request's web page starts with https, since a click passes only web addresses to the system. */
  url: string;
}

/** Herdr's `exec` returns what a program printed and the code it ended with. */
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
   * Turns the parsed answer of the site's tool into reviews. It throws on an answer of another shape, and readAnswer
   * then reports an answer it cannot read.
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

/** The layout gives these props to the badge's block. It may leave out each one or give it any type. */
interface BlockProps {
  end_padding?: unknown;
  preview?: unknown;
  width?: unknown;
}

/** The block's props as the badge uses them, read once when it starts, each one given a default. */
interface BadgeProps {
  /** `preview: true` shows the made-up reviews. */
  preview: boolean;
  /** The badge's fixed width in pixels, or null when it keeps its own width. */
  width: number | null;
  /** The space after the badge in pixels. */
  endPadding: number;
}

/** The view runs these handlers when the badge is pressed or changes size. */
interface BadgeHandlers {
  press(context: Context): void;
  resize(width: number): void;
}
