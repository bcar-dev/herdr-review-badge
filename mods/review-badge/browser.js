import { exec, notify, window } from "herdr";
import { Opener } from "./config.js";
import { NoteLevel, Platform } from "./enums.js";
import * as messages from "./messages.js";

/** Returns the program that opens a web address on this platform. */
function opener() {
  return window()?.platform === Platform.LINUX ? Opener.LINUX : Opener.OTHER;
}

/**
 * Opens each review's address in the browser. When the program does not run, the badge posts an error notification
 * that names the address.
 * @param {Review[]} reviews
 */
export function openInBrowser(reviews) {
  const program = opener();
  for (const review of reviews) {
    exec(program, [review.url])
      .catch(() => notify({ title: messages.couldNotOpen(review.url), level: NoteLevel.ERROR }));
  }
}
