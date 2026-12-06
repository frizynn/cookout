import type { AlertsState, InboxRow } from "../../unread/index.ts";
import { dayLabel, dayOf, millisOf } from "../../format/index.ts";
import type { InboxAlert } from "../../sdk/index.ts";

type EarlierEntry =
  | { readonly kind: "alert"; readonly key: string; readonly alert: InboxAlert }
  | { readonly kind: "row"; readonly key: string; readonly row: InboxRow }
  | { readonly kind: "day"; readonly key: string; readonly label: string };

interface EarlierLists {
  readonly alerts: readonly InboxAlert[];
  readonly rows: readonly InboxRow[];
  readonly hasMore: boolean;
}

function readAlertsOf(state: AlertsState): readonly InboxAlert[] {
  if (state.status !== "loaded") {
    return [];
  }
  return state.alerts.filter(({ read }) => read);
}

function timeOf(entry: EarlierEntry): string {
  if (entry.kind === "alert") {
    return entry.alert.raisedAt;
  }
  if (entry.kind === "row") {
    return entry.row.latest.message.createdAt;
  }
  return "";
}

function newestFirst(first: EarlierEntry, second: EarlierEntry): number {
  return millisOf(timeOf(second)) - millisOf(timeOf(first));
}

interface Loaded {
  readonly times: readonly string[];
  readonly hasMore: boolean;
}

const EVER = 0;

function shownSince({ hasMore, times }: Loaded): number {
  if (!hasMore) {
    return EVER;
  }
  return Math.min(...times.map((time) => millisOf(time)));
}

function alertsShown({ alerts, hasMore, rows }: EarlierLists): readonly InboxAlert[] {
  const since = shownSince({ hasMore, times: rows.map((row) => row.latest.message.createdAt) });
  return alerts.filter((alert) => millisOf(alert.raisedAt) >= since);
}

function withDays(entries: readonly EarlierEntry[]): readonly EarlierEntry[] {
  const out: EarlierEntry[] = [];
  let shownDay = "";
  for (const entry of entries) {
    const day = dayOf(timeOf(entry));
    if (day !== shownDay) {
      out.push({ key: `day ${day}`, kind: "day", label: dayLabel(timeOf(entry)) });
      shownDay = day;
    }
    out.push(entry);
  }
  return out;
}

function earlierEntries(lists: EarlierLists): readonly EarlierEntry[] {
  const entries: EarlierEntry[] = [
    ...lists.rows.map((row): EarlierEntry => ({ key: row.key, kind: "row", row })),
    ...alertsShown(lists).map((alert): EarlierEntry => ({ alert, key: `alert ${String(alert.id)}`, kind: "alert" })),
  ];
  return withDays(entries.toSorted(newestFirst));
}

interface FirstEntries {
  readonly entries: readonly EarlierEntry[];
  readonly left: number;
}

interface Taking {
  readonly entries: readonly EarlierEntry[];
  readonly count: number;
}

const ONE = 1;

function isDay(entry: EarlierEntry): boolean {
  return entry.kind === "day";
}

function firstEntries({ count, entries }: Taking): FirstEntries {
  const out: EarlierEntry[] = [];
  let taken = 0;
  for (const entry of entries) {
    if (!isDay(entry) && taken === count) {
      break;
    }
    taken += Number(!isDay(entry));
    out.push(entry);
  }
  const total = entries.filter((entry) => !isDay(entry)).length;
  const last = out.length - ONE;
  return { entries: out.filter((entry, index) => !isDay(entry) || index < last), left: total - taken };
}

export { type EarlierEntry, earlierEntries, firstEntries, readAlertsOf, shownSince };
