import { RowActions, RowIconButton } from "../../design-system/feed.tsx";
import { useCallback, useContext } from "react";
import type { InboxRow } from "../../unread/index.ts";
import type { InboxRowActions } from "./use-inbox-row-menu.ts";
import { LandingContext } from "../../landing/index.ts";
import type { ReactNode } from "react";

const TEXT = { done: "Mark done", reply: "Reply" } as const;
const REPLY_BOX = 'aside[aria-label="Conversation"] textarea';

interface InboxRowDoneProps {
  readonly actions: InboxRowActions | null;
  readonly row: InboxRow;
  readonly href: string;
}

export function InboxRowDone(props: InboxRowDoneProps): ReactNode {
  const { actions, href, row } = props;
  const { watch } = useContext(LandingContext);
  const handleDone = useCallback(() => {
    if (actions !== null) {
      actions.markDone(row);
    }
  }, [actions, row]);
  const handleReply = useCallback(() => {
    watch(() => globalThis.document.querySelector(REPLY_BOX));
    globalThis.location.hash = href;
  }, [href, watch]);
  return (
    actions !== null && (
      <RowActions>
        <RowIconButton icon="reply" label={TEXT.reply} onClick={handleReply} />
        <RowIconButton icon="mark-read" label={TEXT.done} onClick={handleDone} />
      </RowActions>
    )
  );
}
