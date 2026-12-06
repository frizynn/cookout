import type { OfflineAlertId, PublicId } from "../../sdk/index.ts";
import type { AlertGroup } from "./alert-groups.ts";
import { AlertGroupRow } from "./alert-group-row.tsx";
import type { ReactNode } from "react";
import { UnreadAlertRow } from "./unread-alert-row.tsx";
import { isGrouped } from "./alert-groups.ts";

interface AlertGroupEntryProps {
  readonly group: AlertGroup;
  readonly open: boolean;
  readonly onToggle: (key: string) => void;
  readonly onMarkRead: (id: OfflineAlertId) => void;
  readonly onRevoke: (session: PublicId) => void;
}

export function AlertGroupEntry(props: AlertGroupEntryProps): ReactNode {
  const { group, onMarkRead, onRevoke } = props;
  if (!isGrouped(group)) {
    return group.alerts.map((alert) => (
      <UnreadAlertRow alert={alert} key={alert.id} onMarkRead={onMarkRead} onRevoke={onRevoke} />
    ));
  }
  return (
    <>
      <AlertGroupRow group={group} onMarkRead={onMarkRead} onToggle={props.onToggle} open={props.open} />
      {props.open &&
        group.alerts.map((alert) => (
          <UnreadAlertRow alert={alert} inner key={alert.id} onMarkRead={onMarkRead} onRevoke={onRevoke} />
        ))}
    </>
  );
}
