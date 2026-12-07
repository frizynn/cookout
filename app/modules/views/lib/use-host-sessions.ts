import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import { SESSION, rankOf } from "./session-sort.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { Layout } from "../../layout/index.ts";
import type { Route } from "../../paths/index.ts";
import { hrefOf } from "../../paths/index.ts";
import { identityList } from "../../board/index.ts";
import { useBoardStore } from "./use-board.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

type Folds = ReturnType<Layout["snapshot"]>["sessionFolds"];

const TEXT = {
  background: "Background",
  done: "Done",
  noOwner: "No owner",
  other: "Other",
  waiting: "Waiting",
  working: "Working",
} as const;
const TONES = { background: "gray", done: "gray", waiting: "amber", working: "green" } as const;
const SEPARATOR = " · ";
const ONE = 1;
const SLUG = /[^a-z0-9]+/gu;
const EDGES = /^-+|-+$/gu;
const SLUG_LENGTH = 40;
const START = 0;

interface SessionRow {
  readonly key: string;
  readonly shown: string;
  readonly detail: string;
  readonly state: string;
  readonly tone: (typeof TONES)[keyof typeof TONES];
  readonly href: string;
  readonly current: boolean;
  readonly drop: string;
}

interface SessionsGroup {
  readonly key: string;
  readonly label: string;
  readonly rows: readonly SessionRow[];
  readonly open: boolean;
}

interface Shaping {
  readonly sessions: readonly ListedHostSession[];
  readonly identities: readonly Identity[];
  readonly folds: Folds;
  readonly route: Route;
}

function groupKey(group: string): string {
  const slug = group.toLowerCase().replaceAll(SLUG, "-").replaceAll(EDGES, "").slice(START, SLUG_LENGTH);
  return slug || "other";
}

function stateOf(session: ListedHostSession): keyof typeof TONES {
  if (session.state === "working" && session.activity === "background") {
    return "background";
  }
  return session.state;
}

function ownerShown(session: ListedHostSession, names: ReadonlyMap<string, string>): string {
  return names.get(session.owner ?? "") ?? session.owner ?? TEXT.noOwner;
}

function detailOf(session: ListedHostSession, names: ReadonlyMap<string, string>, manyHosts: boolean): string {
  const parts = [ownerShown(session, names)];
  if (typeof session.folder === "string") {
    parts.push(session.folder);
  }
  if (manyHosts) {
    parts.push(session.host);
  }
  return parts.join(SEPARATOR);
}

function keyOf(session: ListedHostSession): string {
  return `${session.host}/${session.id}`;
}

function isOpen(route: Route, session: ListedHostSession): boolean {
  return route.name === "session" && route.host === session.host && route.session === session.id;
}

function bySaved(folds: Folds) {
  return (first: ListedHostSession, second: ListedHostSession): number => {
    const rank =
      rankOf({ key: keyOf(first), order: folds.sessions }) - rankOf({ key: keyOf(second), order: folds.sessions });
    const working = Number(second.state === "working") - Number(first.state === "working");
    return rank || working || first.name.localeCompare(second.name);
  };
}

interface RowMaking {
  readonly session: ListedHostSession;
  readonly names: ReadonlyMap<string, string>;
  readonly manyHosts: boolean;
  readonly route: Route;
}

function rowOf({ manyHosts, names, route, session }: RowMaking): SessionRow {
  return {
    current: isOpen(route, session),
    detail: detailOf(session, names, manyHosts),
    drop: `${SESSION}${keyOf(session)}`,
    href: hrefOf({ host: session.host, name: "session", session: session.id, tab: "chat" }),
    key: keyOf(session),
    shown: session.name,
    state: TEXT[stateOf(session)],
    tone: TONES[stateOf(session)],
  };
}

interface Gathered {
  readonly label: string;
  readonly rows: SessionRow[];
}

function sortedGroups(byGroup: ReadonlyMap<string, Readonly<Gathered>>, folds: Folds): readonly SessionsGroup[] {
  const groups: SessionsGroup[] = [];
  for (const [key, group] of byGroup) {
    groups.push({ key, label: group.label, open: !folds.closed.includes(key), rows: group.rows });
  }
  return groups.toSorted(
    (first, second) =>
      rankOf({ key: first.key, order: folds.order }) - rankOf({ key: second.key, order: folds.order }) ||
      Number(first.label === TEXT.other) - Number(second.label === TEXT.other) ||
      first.label.localeCompare(second.label),
  );
}

function groupsOf({ folds, identities, route, sessions }: Shaping): readonly SessionsGroup[] {
  const names = new Map(identities.map((identity) => [identity.name, identity.displayName ?? identity.name]));
  const manyHosts = new Set(sessions.map((session) => session.host)).size > ONE;
  const byGroup = new Map<string, Gathered>();
  for (const session of sessions.toSorted(bySaved(folds))) {
    const label = session.group ?? TEXT.other;
    const key = groupKey(label);
    const group = byGroup.get(key) ?? { label, rows: [] };
    group.rows.push(rowOf({ manyHosts, names, route, session }));
    byGroup.set(key, group);
  }
  return sortedGroups(byGroup, folds);
}

interface HostSessionsNeeds {
  readonly layout: Layout;
  readonly route: Route;
}

function useHostSessions({ layout, route }: HostSessionsNeeds): readonly SessionsGroup[] {
  const store = useBoardStore();
  const listed = useSyncExternalStore(store.subscribeShowing("hostSessions"), () => store.snapshot().hostSessions);
  const sessions = useMemo(() => listed.filter((session) => typeof session.kind !== "string"), [listed]);
  const identities = useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
  const { sessionFolds } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  return useMemo(
    () => groupsOf({ folds: sessionFolds, identities, route, sessions }),
    [identities, route, sessionFolds, sessions],
  );
}

export { type SessionRow, type SessionsGroup, useHostSessions };
