import type { DropSpot } from "./channel-drop.ts";

type SessionDragged =
  | { readonly kind: "group"; readonly key: string }
  | { readonly kind: "session"; readonly key: string; readonly group: string };

interface SortedGroup {
  readonly key: string;
  readonly rows: readonly { readonly key: string }[];
}

interface SessionSorted {
  readonly order: readonly string[];
  readonly sessions: readonly string[];
}

const GROUP = "sgroup:";
const SESSION = "session:";
const AFTER = 1;
const MISSING = -1;
const KEEP = 0;

function moved(
  keys: readonly string[],
  which: string,
  spot: { readonly to: string; readonly after: boolean },
): string[] {
  const left = keys.filter((key) => key !== which);
  const at = left.indexOf(spot.to);
  if (at === MISSING) {
    return [...keys];
  }
  left.splice(at + Number(spot.after) * AFTER, KEEP, which);
  return left;
}

interface SessionDropping {
  readonly dragged: SessionDragged;
  readonly spot: DropSpot | null;
  readonly groups: readonly SortedGroup[];
}

interface SessionMove {
  readonly dragged: Extract<SessionDragged, { readonly kind: "session" }>;
  readonly spot: DropSpot;
  readonly groups: readonly SortedGroup[];
}

function inGroup({ dragged, groups, spot }: SessionMove): boolean {
  const to = spot.key.slice(SESSION.length);
  const holding = groups.filter((found) => found.rows.some((row) => row.key === to));
  return spot.key.startsWith(SESSION) && holding.slice(KEEP, AFTER).some((found) => found.key === dragged.group);
}

interface GroupMove {
  readonly key: string;
  readonly spot: DropSpot;
  readonly order: readonly string[];
  readonly sessions: readonly string[];
}

function movedGroup({ key, order, sessions, spot }: GroupMove): SessionSorted | null {
  if (!spot.key.startsWith(GROUP)) {
    return null;
  }
  return { order: moved(order, key, { after: spot.after, to: spot.key.slice(GROUP.length) }), sessions };
}

function droppedSessions({ dragged, groups, spot }: SessionDropping): SessionSorted | null {
  if (spot === null) {
    return null;
  }
  const order = groups.map((group) => group.key);
  const sessions = groups.flatMap((group) => group.rows.map((row) => row.key));
  if (dragged.kind === "group") {
    return movedGroup({ key: dragged.key, order, sessions, spot });
  }
  if (!inGroup({ dragged, groups, spot })) {
    return null;
  }
  return { order, sessions: moved(sessions, dragged.key, { after: spot.after, to: spot.key.slice(SESSION.length) }) };
}

interface Ranking {
  readonly order: readonly string[];
  readonly key: string;
}

function rankOf({ key, order }: Ranking): number {
  const at = order.indexOf(key);
  if (at === MISSING) {
    return order.length;
  }
  return at;
}

export { droppedSessions, GROUP, rankOf, SESSION, type SessionDragged, type SessionSorted, type SortedGroup };
