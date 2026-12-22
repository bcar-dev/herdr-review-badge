import { exec, notify, window } from "herdr";
import { Opener } from "./config.js";
import { NoteLevel, Platform } from "./enums.js";
import * as messages from "./messages.js";

/** @param {Review[]} reviews */
export function openInBrowser(reviews) {
  const program = window()?.platform === Platform.LINUX ? Opener.LINUX : Opener.OTHER;
  for (const review of reviews) {
    exec(program, [review.url])
      .catch(() => notify({ title: messages.couldNotOpen(review.url), level: NoteLevel.ERROR }));
  }
}
