import type { DoneDay, DoneSources } from "./done-entries.ts";
import { doneDaysOf, isOlderThanKept } from "./done-entries.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { InboxItem } from "../../sdk/index.ts";
import type { Unread } from "../../unread/index.ts";

interface DoneShown {
  readonly days: readonly DoneDay[];
  readonly loading: boolean;
  readonly hasMore: boolean;
}

interface DoneOf {
  readonly unread: Unread;
  readonly me: string;
}

type EarlierState = ReturnType<Unread["earlier"]["snapshot"]>;
type AlertsState = ReturnType<Unread["alerts"]["snapshot"]>;
type NudgesState = ReturnType<Unread["nudges"]["snapshot"]>;

const NO_ITEMS: readonly InboxItem[] = [];

function itemsOf(state: EarlierState): readonly InboxItem[] {
  if (state.status !== "loaded") {
    return NO_ITEMS;
  }
  return state.items;
}

function alertsOf(state: AlertsState): DoneSources["alerts"] {
  if (state.status !== "loaded") {
    return [];
  }
  return state.alerts;
}

function nudgesOf(state: NudgesState): DoneSources["nudges"] {
  if (state.status !== "loaded") {
    return [];
  }
  return state.nudges;
}

function hasMoreOf(state: EarlierState): boolean {
  return state.status === "loaded" && state.hasMore && !isOlderThanKept(state.items);
}

function useDoneDays({ me, unread }: DoneOf): DoneShown {
  const { alerts, earlier, markUnread, nudges } = unread;
  const earlierState = useSyncExternalStore(earlier.subscribe, earlier.snapshot);
  const alertState = useSyncExternalStore(alerts.subscribe, alerts.snapshot);
  const nudgeState = useSyncExternalStore(nudges.subscribe, nudges.snapshot);
  const days = useMemo(
    () =>
      doneDaysOf({
        alerts: alertsOf(alertState),
        items: itemsOf(earlierState),
        markAlertUnread: alerts.markUnread,
        markNudgeUnread: nudges.markUnread,
        markUnread,
        me,
        nudges: nudgesOf(nudgeState),
      }),
    [alertState, alerts, earlierState, markUnread, me, nudgeState, nudges],
  );
  return { days, hasMore: hasMoreOf(earlierState), loading: earlierState.status === "loading" };
}

export { useDoneDays };
