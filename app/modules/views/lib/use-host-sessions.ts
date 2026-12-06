import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import { identityList } from "../../board/index.ts";
import { useBoardStore } from "./use-board.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

const TEXT = { done: "Done", label: "Sessions", noOwner: "No owner", working: "Working" } as const;

const SEPARATOR = " · ";

const ONE = 1;

interface SessionRow {
  readonly key: string;
  readonly shown: string;
  readonly detail: string;
  readonly state: string;
  readonly busy: boolean;
}

interface SessionsGroup {
  readonly label: string;
  readonly rows: readonly SessionRow[];
}

interface Shaping {
  readonly sessions: readonly ListedHostSession[];
  readonly identities: readonly Identity[];
}

function ownerShown(session: ListedHostSession, names: ReadonlyMap<string, string>): string {
  if (typeof session.owner !== "string") {
    return TEXT.noOwner;
  }
  return names.get(session.owner) ?? session.owner;
}

function stateShown(session: ListedHostSession): string {
  if (session.state === "working") {
    return TEXT.working;
  }
  return TEXT.done;
}

interface Detailing {
  readonly names: ReadonlyMap<string, string>;
  readonly manyHosts: boolean;
}

function detailOf(session: ListedHostSession, { manyHosts, names }: Detailing): string {
  const parts = [ownerShown(session, names)];
  if (typeof session.folder === "string") {
    parts.push(session.folder);
  }
  if (manyHosts) {
    parts.push(session.host);
  }
  return parts.join(SEPARATOR);
}

function workingFirst(first: ListedHostSession, second: ListedHostSession): number {
  const order = Number(second.state === "working") - Number(first.state === "working");
  return order || first.name.localeCompare(second.name);
}

function sessionsGroup({ identities, sessions }: Shaping): SessionsGroup {
  const names = new Map(identities.map((identity) => [identity.name, identity.displayName ?? identity.name]));
  const detailing = { manyHosts: new Set(sessions.map((session) => session.host)).size > ONE, names };
  const rows = sessions.toSorted(workingFirst).map((session) => ({
    busy: session.state === "working",
    detail: detailOf(session, detailing),
    key: `${session.reportedBy}/${session.host}/${session.id}`,
    shown: session.name,
    state: stateShown(session),
  }));
  return { label: TEXT.label, rows };
}

function useHostSessions(): SessionsGroup {
  const store = useBoardStore();
  const sessions = useSyncExternalStore(store.subscribeShowing("hostSessions"), () => store.snapshot().hostSessions);
  const identities = useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
  return useMemo(() => sessionsGroup({ identities, sessions }), [identities, sessions]);
}

export { type SessionsGroup, useHostSessions };
