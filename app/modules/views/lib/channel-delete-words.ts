import type { BoardState } from "../../board/index.ts";

const CHANNEL_DELETE_TEXT = {
  body: "This deletes the channel with all its messages, threads and files, for everyone. It can't be undone.",
  confirm: "Delete channel",
  row: "Delete channel",
  rowHint: "Deletes it and everything in it, for everyone",
} as const;

function refusalWords(deleting: BoardState["channelDeleting"]): string | null {
  if (deleting.refusal === null) {
    return null;
  }
  return `Couldn't delete the channel (${deleting.refusal.code}): ${deleting.refusal.message}`;
}

export { CHANNEL_DELETE_TEXT, refusalWords };
