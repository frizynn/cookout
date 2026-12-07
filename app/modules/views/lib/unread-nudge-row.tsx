import type { DoneNote, Nudges } from "../../unread/index.ts";
import { NeedsYouButton } from "./needs-you-button.tsx";
import { NeedsYouButtons } from "./needs-you-buttons.tsx";
import { NeedsYouLink } from "./needs-you-link.tsx";
import type { Nudge } from "../../sdk/index.ts";
import { NudgeRow } from "./nudge-row.tsx";
import type { ReactNode } from "react";
import { firstLineOf } from "./first-line.ts";
import { hrefOf } from "../../paths/index.ts";
import { useCallback } from "react";

const KEYS = { close: "x", done: "e" } as const;

const TEXT = { close: "Close thread", closed: "Closed: ", done: "Done", marked: "Done: ", reply: "Reply" } as const;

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
        <NeedsYouButton keys={KEYS.close} onClick={handleClose}>
          {TEXT.close}
        </NeedsYouButton>
        <NeedsYouButton keys={KEYS.done} onClick={handleMarkRead}>
          {TEXT.done}
        </NeedsYouButton>
        <NeedsYouLink href={hrefOf({ channel: nudge.channel.name, name: "thread", thread: nudge.parent.id })}>
          {TEXT.reply}
        </NeedsYouLink>
      </NeedsYouButtons>
    </NudgeRow>
  );
}
