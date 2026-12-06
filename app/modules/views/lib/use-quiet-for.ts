import type { Nudge } from "../../sdk/index.ts";
import { millisOf } from "../../format/index.ts";
import { useTimeAgo } from "./use-time-ago.ts";

const DAY_MS = 86_400_000;
const ONE = 1;

interface QuietFor {
  readonly why: string;
  readonly time: string;
}

function quietSinceOf({ parent }: Pick<Nudge, "parent">): string {
  return parent.latestReplyAt ?? parent.createdAt;
}

function daysText(days: number): string {
  if (days === ONE) {
    return "1 day";
  }
  return `${String(days)} days`;
}

function useQuietFor(nudge: Pick<Nudge, "parent" | "raisedAt">): QuietFor {
  const since = quietSinceOf(nudge);
  const days = Math.max(ONE, Math.floor((millisOf(nudge.raisedAt) - millisOf(since)) / DAY_MS));
  const time = useTimeAgo(since);
  return { time, why: `Quiet for ${daysText(days)}` };
}

export { useQuietFor };
