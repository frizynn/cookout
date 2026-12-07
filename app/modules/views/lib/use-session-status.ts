import type { HostSessionStatus, HostSessionUsage } from "../../agent-sessions/host-session-asks.ts";
import { dateTimeOf, timeOf } from "../../format/index.ts";
import { useMemo } from "react";

const TEXT = {
  context: "Context",
  fiveHour: "5-hour limit",
  resets: (when: string) => `Resets ${when}`,
  sevenDay: "Weekly limit",
  tokens: (used: string, size: string) => `${used} of ${size} tokens`,
} as const;

const THOUSAND = 1000;
const MILLION = 1_000_000;
const TENTH = 10;

interface Row {
  readonly label: string;
  readonly percent: number;
  readonly detail: string;
}

interface ShownStatus {
  readonly percent: number | null;
  readonly rows: readonly Row[];
  readonly tasks: readonly string[];
  readonly goal: string | null;
  readonly limitedUntil: string | null;
}

function tokensOf(count: number): string {
  if (count >= MILLION) {
    return `${String(Math.round(count / (MILLION / TENTH)) / TENTH)}M`;
  }
  if (count >= THOUSAND) {
    return `${String(Math.round(count / THOUSAND))}k`;
  }
  return String(count);
}

function limitRow(label: string, usage: HostSessionUsage | null, when: (iso: string) => string): readonly Row[] {
  if (usage === null) {
    return [];
  }
  return [{ detail: TEXT.resets(when(usage.resetsAt)), label, percent: usage.percent }];
}

function shortTime(iso: string): string {
  return timeOf(iso).short;
}

function limitRows(status: HostSessionStatus): readonly Row[] {
  const limits = status.limits ?? {};
  return [
    ...limitRow(TEXT.fiveHour, limits.fiveHour ?? null, shortTime),
    ...limitRow(TEXT.sevenDay, limits.sevenDay ?? null, dateTimeOf),
  ];
}

function rowsOf(status: HostSessionStatus): readonly Row[] {
  const context = status.context ?? null;
  if (context === null) {
    return [];
  }
  const tokens = TEXT.tokens(tokensOf(context.tokens), tokensOf(context.size));
  return [{ detail: tokens, label: TEXT.context, percent: context.percent }, ...limitRows(status)];
}

function percentOf(status: HostSessionStatus): number | null {
  const context = status.context ?? null;
  if (context === null) {
    return null;
  }
  return context.percent;
}

function limitedOf(status: HostSessionStatus): string | null {
  const until = status.limitedUntil ?? null;
  if (until === null) {
    return null;
  }
  return dateTimeOf(until);
}

function useSessionStatus(status: HostSessionStatus): ShownStatus {
  return useMemo(
    () => ({
      goal: status.goal ?? null,
      limitedUntil: limitedOf(status),
      percent: percentOf(status),
      rows: rowsOf(status),
      tasks: (status.tasks ?? []).map((task) => task.name),
    }),
    [status],
  );
}

export { type ShownStatus, useSessionStatus };
