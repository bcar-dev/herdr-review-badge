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
 * Herdr types the answer of `theme()` as a record with any string as a key. This type lists the names, so a misspelled
 * one fails the type check instead of drawing nothing.
 */
type Theme = Record<"background" | "border" | "chrome" | "foreground" | "hover" | "muted", Color>;

type BadgeState = import("./enums.js").BadgeState;

interface Review {
  title: string;
  /** Starts with https, since a click passes only web addresses to the system. */
  url: string;
}

interface CommandResult {
  code: number;
  stdout: string;
  stderr: string;
}

interface Site {
  name: string;
  command: string;
  args: string[];
  /** Throws on an answer of another shape, and readAnswer then reports an answer it cannot read. */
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

interface BlockProps {
  end_padding?: unknown;
  preview?: unknown;
  width?: unknown;
}

interface BadgeProps {
  preview: boolean;
  /** In pixels, or null when the badge keeps its own width. */
  width: number | null;
  endPadding: number;
}

interface BadgeHandlers {
  press(context: Context): void;
  resize(width: number): void;
}
