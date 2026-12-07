import { FeedFoldHeading, FeedList, MoreButton } from "../../design-system/feed.tsx";
import type { InboxAlert, OfflineAlertId, PublicId } from "../../sdk/index.ts";
import { moreTextOf, useFeedFold } from "./use-feed-fold.ts";
import { AlertGroupEntry } from "./alert-group-entry.tsx";
import type { ReactNode } from "react";
import { alertGroupsOf } from "./alert-groups.ts";
import { useMarkAllAlerts } from "./use-mark-all-alerts.ts";
import { useMemo } from "react";
import { useOpenGroups } from "./use-open-groups.ts";

const NONE = 0;
const TITLE = "Alerts";
const DISMISS = "Mark all read";
const OPEN_BY_THREES = { open: true, page: 3 } as const;

interface InboxAlertsProps {
  readonly alerts: readonly InboxAlert[];
  readonly onMarkRead: (id: OfflineAlertId) => void;
  readonly onRevoke: (session: PublicId) => void;
}

export function InboxAlerts(props: InboxAlertsProps): ReactNode {
  const { alerts, onMarkRead, onRevoke } = props;
  const fold = useFeedFold(OPEN_BY_THREES);
  const { onShowMore: handleShowMore, onToggle: handleToggle } = fold;
  const handleDismiss = useMarkAllAlerts({ alerts, onMarkRead });
  const groups = useMemo(() => alertGroupsOf(alerts), [alerts]);
  const shown = groups.slice(NONE, fold.shown);
  const left = groups.length - shown.length;
  const open = useOpenGroups();
  const handleGroupToggle = open.onToggle;
  return (
    alerts.length > NONE && (
      <>
        <FeedFoldHeading
          count={alerts.length}
          dismiss={DISMISS}
          onDismiss={handleDismiss}
          onToggle={handleToggle}
          open={fold.open}
          title={TITLE}
        />
        {fold.open && (
          <FeedList label={TITLE}>
            {shown.map((group) => (
              <AlertGroupEntry
                group={group}
                key={group.key}
                onMarkRead={onMarkRead}
                onRevoke={onRevoke}
                onToggle={handleGroupToggle}
                open={open.opened.has(group.key)}
              />
            ))}
          </FeedList>
        )}
        {fold.open && left > NONE && (
          <MoreButton loading={false} onClick={handleShowMore}>
            {moreTextOf({ left, page: fold.page })}
          </MoreButton>
        )}
      </>
    )
  );
}
