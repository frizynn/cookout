import type { Alerts, DoneNote } from "../../unread/index.ts";
import { isLoginAlert, liveSessionOf } from "./alert-text.ts";
import type { AlertGroup } from "./alert-groups.ts";
import { NeedsYouAlertRow } from "./needs-you-alert-row.tsx";
import type { ReactNode } from "react";
import { RowButton } from "../../design-system/feed.tsx";
import { groupDetailOf } from "./alert-groups.ts";
import { useCallback } from "react";
import { useLoginSessions } from "./use-login-sessions.ts";

const NONE = 0;

const TEXT = { done: "Done", itWasMe: "It was me", revoke: "Revoke sessions", undone: "Done: " } as const;

function doneLabelOf(group: AlertGroup): string {
  if (group.alerts.every(isLoginAlert)) {
    return TEXT.itWasMe;
  }
  return TEXT.done;
}

interface NeedsYouAlertProps {
  readonly group: AlertGroup;
  readonly store: Pick<Alerts, "markRead" | "markUnread" | "revoke">;
  readonly doneNote: DoneNote;
}

export function NeedsYouAlert(props: NeedsYouAlertProps): ReactNode {
  const { doneNote, group, store } = props;
  const live = useLoginSessions({ alerts: group.alerts, sessionOf: liveSessionOf });
  const handleDone = useCallback(() => {
    for (const alert of group.alerts) {
      store.markRead(alert.id);
    }
    doneNote.show({
      text: `${TEXT.undone}${group.text}`,
      undo: () => {
        for (const alert of group.alerts) {
          store.markUnread(alert.id);
        }
      },
    });
  }, [doneNote, group, store]);
  const handleRevoke = useCallback(() => {
    for (const session of live) {
      store.revoke(session);
    }
  }, [live, store]);
  return (
    <NeedsYouAlertRow detail={groupDetailOf(group)} title={group.text}>
      <RowButton onClick={handleDone}>{doneLabelOf(group)}</RowButton>
      {live.length > NONE && <RowButton onClick={handleRevoke}>{TEXT.revoke}</RowButton>}
    </NeedsYouAlertRow>
  );
}
