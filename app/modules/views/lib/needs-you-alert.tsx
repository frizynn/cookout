import type { Alerts, DoneNote } from "../../unread/index.ts";
import { isLoginAlert, liveSessionOf } from "./alert-text.ts";
import type { AlertGroup } from "./alert-groups.ts";
import { NeedsYouAlertRow } from "./needs-you-alert-row.tsx";
import { NeedsYouButton } from "./needs-you-button.tsx";
import type { ReactNode } from "react";
import { RevokeConfirm } from "./revoke-confirm.tsx";
import type { SessionList } from "../../board/index.ts";
import { groupDetailOf } from "./alert-groups.ts";
import { useAsking } from "./use-asking.ts";
import { useCallback } from "react";
import { useLoginSessions } from "./use-login-sessions.ts";

const NONE = 0;
const DONE_KEY = "e";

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
  readonly sessionList: SessionList;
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
  const asking = useAsking();
  const handleAsk = asking.onAsk;
  const handleCancel = asking.onCancel;
  const handleRevoke = useCallback(() => {
    asking.onCancel();
    for (const session of live) {
      store.revoke(session);
    }
  }, [asking, live, store]);
  return (
    <NeedsYouAlertRow detail={groupDetailOf(group)} title={group.text}>
      <NeedsYouButton keys={DONE_KEY} onClick={handleDone}>
        {doneLabelOf(group)}
      </NeedsYouButton>
      {live.length > NONE && (
        <NeedsYouButton keys="" onClick={handleAsk}>
          {TEXT.revoke}
        </NeedsYouButton>
      )}
      <RevokeConfirm
        live={live}
        onCancel={handleCancel}
        onConfirm={handleRevoke}
        open={asking.open}
        sessionList={props.sessionList}
      />
    </NeedsYouAlertRow>
  );
}
