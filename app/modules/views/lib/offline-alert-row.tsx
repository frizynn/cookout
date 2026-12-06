import { alertTextOf, backTextOf } from "./alert-text.ts";
import { FeedAlertRow } from "../../design-system/feed.tsx";
import type { OfflineAlert } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { useTimeAgo } from "./use-time-ago.ts";

interface OfflineAlertRowProps {
  readonly alert: OfflineAlert;
  readonly inner: boolean;
  readonly children?: ReactNode;
}

export function OfflineAlertRow(props: OfflineAlertRowProps): ReactNode {
  const { alert } = props;
  const raised = useTimeAgo(alert.raisedAt);
  const back = useTimeAgo(alert.backOnlineAt ?? alert.raisedAt);
  return (
    <FeedAlertRow
      inner={props.inner}
      detail={`${raised} · ${backTextOf({ ago: back, alert })}`}
      title={alertTextOf(alert)}
    >
      {props.children}
    </FeedAlertRow>
  );
}
