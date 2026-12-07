import type { DoneNote, Nudges } from "../../unread/index.ts";
import { NeedsYouButtons } from "./needs-you-buttons.tsx";
import type { Nudge } from "../../sdk/index.ts";
import { NudgeRow } from "./nudge-row.tsx";
import type { ReactNode } from "react";
import { RowButton } from "../../design-system/feed.tsx";
import { firstLineOf } from "./first-line.ts";
import { useCallback } from "react";

const TEXT = { close: "Close thread", closed: "Closed: ", done: "Done", marked: "Done: " } as const;

interface UnreadNudgeRowProps {
  readonly nudge: Nudge;
  readonly nudges: Pick<Nudges, "close" | "markRead" | "markUnread" | "reopen">;
  readonly doneNote: DoneNote;
}

export function UnreadNudgeRow(props: UnreadNudgeRowProps): ReactNode {
  const { doneNote, nudge, nudges } = props;
  const line = firstLineOf(nudge.parent.text);
  const handleClose = useCallback(() => {
    nudges.close(nudge);
    doneNote.show({
      text: `${TEXT.closed}${line}`,
      undo: () => {
        nudges.reopen(nudge);
      },
    });
  }, [doneNote, line, nudges, nudge]);
  const handleMarkRead = useCallback(() => {
    nudges.markRead(nudge.id);
    doneNote.show({
      text: `${TEXT.marked}${line}`,
      undo: () => {
        nudges.markUnread(nudge.id);
      },
    });
  }, [doneNote, line, nudges, nudge]);
  return (
    <NudgeRow nudge={nudge} unread>
      <NeedsYouButtons>
        <RowButton onClick={handleClose}>{TEXT.close}</RowButton>
        <RowButton onClick={handleMarkRead}>{TEXT.done}</RowButton>
      </NeedsYouButtons>
    </NudgeRow>
  );
}
