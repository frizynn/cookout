import type { InboxRow, Unread } from "../../unread/index.ts";
import type { InboxRowActions } from "./use-inbox-row-menu.ts";
import type { Keymap } from "../../keymap/index.ts";
import { firstLineOf } from "./first-line.ts";
import { oldestOf } from "./use-inbox-row-menu.ts";
import { useBoardStore } from "./use-board.ts";
import { useMemo } from "react";

const DONE = "Done: ";

interface InboxActionsOf {
  readonly keymap: Keymap;
  readonly unread: Unread;
}

function useInboxActions({ keymap, unread }: InboxActionsOf): InboxRowActions {
  const { ack } = useBoardStore().calls;
  const { doneNote, markUnread } = unread;
  const { shortcutOf } = keymap;
  return useMemo(
    () => ({
      ack,
      markDone: (row: InboxRow) => {
        const first = oldestOf(row).message.id;
        ack(row.latest.message.id);
        doneNote.show({
          text: `${DONE}${firstLineOf(row.latest.message.text)}`,
          undo: () => {
            markUnread(first);
          },
        });
      },
      markUnread,
      shortcutOf,
    }),
    [ack, doneNote, markUnread, shortcutOf],
  );
}

export { type InboxActionsOf, useInboxActions };
