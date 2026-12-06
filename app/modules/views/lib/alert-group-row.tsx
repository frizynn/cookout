import type { AlertGroup } from "./alert-groups.ts";
import { FeedAlertRow } from "../../design-system/feed.tsx";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { OfflineAlertId } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { groupDetailOf } from "./alert-groups.ts";
import { useCallback } from "react";

interface AlertGroupRowProps {
  readonly group: AlertGroup;
  readonly open: boolean;
  readonly onToggle: (key: string) => void;
  readonly onMarkRead: (id: OfflineAlertId) => void;
}

function foldLabelOf({ group, open }: Pick<AlertGroupRowProps, "group" | "open">): string {
  if (open) {
    return `Hide the ${String(group.alerts.length)} alerts`;
  }
  return `Show the ${String(group.alerts.length)} alerts`;
}

export function AlertGroupRow(props: AlertGroupRowProps): ReactNode {
  const { group, onMarkRead, onToggle } = props;
  const handleToggle = useCallback(() => {
    onToggle(group.key);
  }, [group.key, onToggle]);
  const handleMarkRead = useCallback(() => {
    for (const alert of group.alerts) {
      onMarkRead(alert.id);
    }
  }, [group.alerts, onMarkRead]);
  return (
    <FeedAlertRow detail={groupDetailOf(group)} title={group.text}>
      <IconActionButton expanded={props.open} icon="fold" label={foldLabelOf(props)} onClick={handleToggle} />
      <IconActionButton
        icon="mark-read"
        label={`Mark all ${String(group.alerts.length)} read`}
        onClick={handleMarkRead}
      />
    </FeedAlertRow>
  );
}
