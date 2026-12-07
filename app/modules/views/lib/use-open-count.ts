import { inboxOf, rowsOf } from "../../board/index.ts";
import { needsYouCountOf } from "./open-count.ts";
import { useBoardInbox } from "./use-board-inbox.ts";
import { useMemo } from "react";

const NONE = 0;

function useOpenCount(me: string): number {
  const inbox = useBoardInbox(inboxOf);
  return useMemo(() => {
    if (inbox.status !== "loaded") {
      return NONE;
    }
    return rowsOf({ items: inbox.items, me }).length + needsYouCountOf(inbox);
  }, [inbox, me]);
}

export { useOpenCount };
