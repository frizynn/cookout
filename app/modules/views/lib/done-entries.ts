import type { InboxAlert, InboxHistoryNudge, InboxItem } from "../../sdk/index.ts";
import { alertGroupsOf, groupDetailOf } from "./alert-groups.ts";
import { dayLabel, dayOf, isWithinDays, millisOf } from "../../format/index.ts";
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

function messageEntries(sources: DoneSources): readonly DoneEntry[] {
  return rowsOf({ items: sources.items, me: sources.me }).map((row) => {
    const { channel, message } = row.latest;
    const first = oldestOf(row).message.id;
    return {
      at: message.createdAt,
      back: () => {
        sources.markUnread(first);
      },
      detail: firstLineOf(message.text),
      key: `message ${row.key}`,
      kind: "message",
      title: `@${message.author.name} in #${channel.name}`,
    };
  });
}

function nudgeEntries(sources: DoneSources): readonly DoneEntry[] {
  return sources.nudges
    .filter(({ read }) => read)
    .map((nudge) => ({
      at: nudge.raisedAt,
      back: () => {
        sources.markNudgeUnread(nudge.id);
      },
      detail: `#${nudge.channel.name} · ${firstLineOf(nudge.parent.text)}`,
      key: `nudge ${String(nudge.id)}`,
      kind: "nudge",
      title: "Quiet thread",
    }));
}

function alertEntries(sources: DoneSources): readonly DoneEntry[] {
  const read = sources.alerts.filter((alert) => alert.read && isKept(alert.raisedAt));
  const days = Map.groupBy(read, ({ raisedAt }) => dayOf(raisedAt));
  return [...days.values()].flatMap((alerts: readonly InboxAlert[]) =>
    alertGroupsOf(alerts).map((group) => ({
      at: latestOf(group.alerts.map(({ raisedAt }) => raisedAt)),
      back: () => {
        for (const alert of group.alerts) {
          sources.markAlertUnread(alert.id);
        }
      },
      detail: groupDetailOf(group),
      key: `alert ${dayOf(latestOf(group.alerts.map(({ raisedAt }) => raisedAt)))} ${group.key}`,
      kind: "alert",
      title: group.text,
    })),
  );
}

function doneDaysOf(sources: DoneSources): readonly DoneDay[] {
  const entries = [...messageEntries(sources), ...nudgeEntries(sources), ...alertEntries(sources)]
    .filter(({ at }) => isKept(at))
    .toSorted((first, second) => millisOf(second.at) - millisOf(first.at));
  const days = Map.groupBy(entries, ({ at }) => dayOf(at));
  return [...days.values()].map((dayEntries: readonly DoneEntry[]) => ({
    entries: dayEntries,
    label: dayLabel(dayEntries.map(({ at }) => at).at(FIRST) ?? ""),
  }));
}

function isOlderThanKept(items: readonly InboxItem[]): boolean {
  const oldest = items.map(({ message }) => message.createdAt).at(LAST);
  return typeof oldest === "string" && !isKept(oldest);
}

export { type DoneDay, type DoneEntry, type DoneKind, type DoneSources, doneDaysOf, isOlderThanKept };
