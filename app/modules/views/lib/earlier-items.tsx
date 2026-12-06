import type { Alerts, Earlier, EarlierState } from "../../unread/index.ts";
import { FeedList, FeedNote } from "../../design-system/feed.tsx";
import { earlierEntries, firstEntries, readAlertsOf } from "./earlier-order.ts";
import { useMemo, useSyncExternalStore } from "react";
import { EarlierEntryView } from "./earlier-entry.tsx";
import { EarlierPageEnd } from "./earlier-page-end.tsx";
import type { FeedFold } from "./use-feed-fold.ts";
import type { InboxSelection } from "../../paths/index.ts";
import type { ReactNode } from "react";
import { rowsOf } from "../../unread/index.ts";

const NONE = 0;
const EMPTY = "Nothing read yet.";

interface EarlierItemsProps {
  readonly state: Extract<EarlierState, { readonly status: "loaded" }>;
  readonly earlier: Earlier;
  readonly fold: FeedFold;
  readonly alerts: Alerts;
  readonly label: string;
  readonly me: string;
  readonly hidden: string | null;
  readonly selected: InboxSelection | null;
}

interface Counted {
  readonly alerts: number;
  readonly rows: number;
  readonly hasMore: boolean;
}

function isEmpty({ alerts, hasMore, rows }: Counted): boolean {
  return rows === NONE && alerts === NONE && !hasMore;
}

export function EarlierItems(props: EarlierItemsProps): ReactNode {
  const { fold, hidden, me, selected, state } = props;
  const { hasMore, items } = state;
  const alertsState = useSyncExternalStore(props.alerts.subscribe, props.alerts.snapshot);
  const alerts = useMemo(() => readAlertsOf(alertsState), [alertsState]);
  const all = useMemo(() => rowsOf({ items, me }), [items, me]);
  const entries = useMemo(
    () => earlierEntries({ alerts, hasMore, rows: all.filter((row) => row.key !== hidden) }),
    [alerts, all, hidden, hasMore],
  );
  const shown = firstEntries({ count: fold.shown, entries });
  const empty = isEmpty({ alerts: alerts.length, hasMore, rows: all.length });
  return (
    <>
      {empty && <FeedNote place="empty">{EMPTY}</FeedNote>}
      {shown.entries.length > NONE && (
        <FeedList label={props.label}>
          {shown.entries.map((entry) => (
            <EarlierEntryView entry={entry} key={entry.key} me={me} selected={selected} />
          ))}
        </FeedList>
      )}
      <EarlierPageEnd earlier={props.earlier} fold={fold} left={shown.left} state={state} />
    </>
  );
}
