import { dateTimeOf, dayOf, timeOf } from "../../format/index.ts";
import type { InboxAlert } from "../../sdk/index.ts";
import { untimedTextOf } from "./alert-text.ts";

const ONE = 1;
const FIRST = 0;

interface AlertGroup {
  readonly key: string;
  readonly text: string;
  readonly alerts: readonly InboxAlert[];
}

function alertGroupsOf(alerts: readonly InboxAlert[]): readonly AlertGroup[] {
  const groups = new Map<string, InboxAlert[]>();
  for (const alert of alerts) {
    const text = untimedTextOf(alert);
    const group = groups.get(text) ?? [];
    group.push(alert);
    groups.set(text, group);
  }
  return [...groups.keys()].map((text) => ({ alerts: groups.get(text) ?? [], key: text, text }));
}

function isGrouped(group: AlertGroup): boolean {
  return group.alerts.length > ONE;
}

function spanOf(group: AlertGroup): string {
  const times = group.alerts.map((alert) => alert.raisedAt).toSorted();
  const first = times.at(FIRST) ?? "";
  const last = times.at(-ONE) ?? first;
  if (dayOf(first) === dayOf(last)) {
    return `${timeOf(first).short} to ${timeOf(last).short}`;
  }
  return `${dateTimeOf(first)} to ${dateTimeOf(last)}`;
}

function groupDetailOf(group: AlertGroup): string {
  return `${String(group.alerts.length)} alerts, ${spanOf(group)}`;
}

export { type AlertGroup, alertGroupsOf, groupDetailOf, isGrouped };
