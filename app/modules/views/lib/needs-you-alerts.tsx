import type { Alerts, DoneNote } from "../../unread/index.ts";
import type { InboxAlert } from "../../sdk/index.ts";
import { NeedsYouAlert } from "./needs-you-alert.tsx";
import type { ReactNode } from "react";
import type { SessionList } from "../../board/index.ts";
import { alertGroupsOf } from "./alert-groups.ts";
import { useMemo } from "react";

interface NeedsYouAlertsProps {
  readonly alerts: readonly InboxAlert[];
  readonly store: Pick<Alerts, "markRead" | "markUnread" | "revoke">;
  readonly doneNote: DoneNote;
  readonly sessionList: SessionList;
}

export function NeedsYouAlerts(props: NeedsYouAlertsProps): ReactNode {
  const groups = useMemo(() => alertGroupsOf(props.alerts), [props.alerts]);
  return groups.map((group) => (
    <NeedsYouAlert
      doneNote={props.doneNote}
      group={group}
      key={group.key}
      sessionList={props.sessionList}
      store={props.store}
    />
  ));
}
