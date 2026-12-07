import type { InboxAlert, InboxHistoryNudge, InboxItem } from "../../sdk/index.ts";
import { alertGroupsOf, groupDetailOf } from "./alert-groups.ts";
import { dayLabel, dayOf, isWithinDays, millisOf, nowIso } from "../../format/index.ts";
import { firstLineOf } from "./first-line.ts";
import { oldestOf } from "./use-inbox-row-menu.ts";
import { rowsOf } from "../../unread/index.ts";

const KEPT_DAYS = 30;
const FIRST = 0;
const LAST = -1;

type DoneKind = "message" | "nudge" | "alert";

interface DoneEntry {
  readonly key: string;
  readonly at: string;
  readonly since: string;
  readonly kind: DoneKind;
  readonly title: string;
  readonly detail: string;
  readonly back: () => void;
}

interface DoneDay {
  readonly label: string;
  readonly entries: readonly DoneEntry[];
}

interface DoneSources {
  readonly me: string;
  readonly items: readonly InboxItem[];
  readonly nudges: readonly InboxHistoryNudge[];
  readonly alerts: readonly InboxAlert[];
  readonly markUnread: (id: InboxItem["message"]["id"]) => void;
  readonly markNudgeUnread: (id: InboxHistoryNudge["id"]) => void;
  readonly markAlertUnread: (id: InboxAlert["id"]) => void;
}

function isKept(at: string): boolean {
  return isWithinDays({ days: KEPT_DAYS, iso: at });
}

function latestOf(times: readonly string[]): string {
  return times.toSorted().at(LAST) ?? "";
}

function resolvedAt(done: { readonly readAt?: string }): string {
  return done.readAt ?? nowIso();
}

function itemResolvedAt(item: InboxItem): string {
  if ("readAt" in item && typeof item.readAt === "string") {
    return item.readAt;
  }
  return nowIso();
}

function messageEntries(sources: DoneSources): readonly DoneEntry[] {
  return rowsOf({ items: sources.items, me: sources.me }).map((row) => {
    const { channel, message } = row.latest;
    const first = oldestOf(row).message.id;
    return {
      at: latestOf(row.items.map(itemResolvedAt)),
      back: () => {
        sources.markUnread(first);
      },
      detail: firstLineOf(message.text),
      key: `message ${row.key}`,
      kind: "message",
      since: message.createdAt,
      title: `@${message.author.name} in #${channel.name}`,
    };
  });
}

function nudgeEntries(sources: DoneSources): readonly DoneEntry[] {
  return sources.nudges
    .filter(({ read }) => read)
    .map((nudge) => ({
      at: resolvedAt(nudge),
      back: () => {
        sources.markNudgeUnread(nudge.id);
      },
      detail: `#${nudge.channel.name} · ${firstLineOf(nudge.parent.text)}`,
      key: `nudge ${String(nudge.id)}`,
      kind: "nudge",
      since: nudge.raisedAt,
      title: "Quiet thread",
    }));
}

function alertEntries(sources: DoneSources): readonly DoneEntry[] {
  const read = sources.alerts.filter((alert) => alert.read && isKept(resolvedAt(alert)));
  const days = Map.groupBy(read, (alert) => dayOf(resolvedAt(alert)));
  return [...days.values()].flatMap((alerts: readonly InboxAlert[]) =>
    alertGroupsOf(alerts).map((group) => ({
      at: latestOf(group.alerts.map(resolvedAt)),
      back: () => {
        for (const alert of group.alerts) {
          sources.markAlertUnread(alert.id);
        }
      },
      detail: groupDetailOf(group),
      key: `alert ${dayOf(latestOf(group.alerts.map(resolvedAt)))} ${group.key}`,
      kind: "alert",
      since: latestOf(group.alerts.map(({ raisedAt }) => raisedAt)),
      title: group.text,
    })),
  );
}

function newestFirst(first: DoneEntry, second: DoneEntry): number {
  return millisOf(second.at) - millisOf(first.at) || millisOf(second.since) - millisOf(first.since);
}

function doneDaysOf(sources: DoneSources): readonly DoneDay[] {
  const entries = [...messageEntries(sources), ...nudgeEntries(sources), ...alertEntries(sources)]
    .filter(({ at }) => isKept(at))
    .toSorted(newestFirst);
  const days = Map.groupBy(entries, ({ at }) => dayOf(at));
  return [...days.values()].map((dayEntries: readonly DoneEntry[]) => ({
    entries: dayEntries,
    label: dayLabel(dayEntries.map(({ at }) => at).at(FIRST) ?? ""),
  }));
}

export { type DoneDay, type DoneEntry, type DoneKind, type DoneSources, doneDaysOf };
