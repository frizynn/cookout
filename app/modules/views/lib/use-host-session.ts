import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import { identityList, loggedInName } from "../../board/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { SessionRoute } from "../../paths/index.ts";
import { hrefOf } from "../../paths/index.ts";
import { useBoardStore } from "./use-board.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

type BoardStore = ReturnType<typeof useBoardStore>;

type ChatStore = BoardStore["calls"]["hostSession"];

type ChatState = ReturnType<ChatStore["snapshot"]>;

const TEXT = {
  background: (count: number) => `${String(count)} in background`,
  chat: "Chat",
  done: "Done",
  noOwner: "No owner",
  terminal: "Terminal",
  waiting: "Waiting",
  working: "Working",
} as const;

const SEPARATOR = " · ";
const NONE = 0;

interface SessionTab {
  readonly label: string;
  readonly href: string;
  readonly current: boolean;
}

interface HostSessionView {
  readonly brief: string;
  readonly listed: ListedHostSession | null;
  readonly folder: string;
  readonly title: string;
  readonly note: string;
  readonly tabs: readonly SessionTab[];
  readonly chat: ChatState;
  readonly store: ChatStore;
  readonly me: string;
  readonly owner: string;
  readonly working: boolean;
  readonly place: { readonly host: string; readonly session: string };
}

type Turn = NonNullable<ChatState["status"]["turn"]>;

const TURNS: Readonly<Record<Turn, string>> = {
  background: TEXT.done,
  idle: TEXT.done,
  waiting: TEXT.waiting,
  working: TEXT.working,
};

function turnOf(listed: ListedHostSession, chat: ChatState): Turn {
  const turn = chat.status.turn ?? null;
  if (turn !== null) {
    return turn;
  }
  if (listed.state === "done") {
    return "idle";
  }
  return listed.state;
}

function briefOf(listed: ListedHostSession | null, chat: ChatState): string {
  if (listed === null) {
    return "";
  }
  return TURNS[turnOf(listed, chat)];
}

function backgroundOf(listed: ListedHostSession, chat: ChatState): readonly string[] {
  const running = (chat.status.tasks ?? []).length;
  const count = Math.max(running, listed.background ?? NONE);
  if (count === NONE) {
    return [];
  }
  return [TEXT.background(count)];
}

function stateShown(listed: ListedHostSession, chat: ChatState): string {
  const shown = [briefOf(listed, chat), ...backgroundOf(listed, chat)];
  const waitingFor = chat.status.waitingFor ?? null;
  if (turnOf(listed, chat) === "waiting" && waitingFor !== null) {
    shown.push(waitingFor);
  }
  return shown.join(SEPARATOR);
}

function displayOf(owner: string, identities: readonly Identity[]): string {
  for (const identity of identities) {
    if (identity.name === owner) {
      return identity.displayName ?? owner;
    }
  }
  return owner;
}

function ownerOf(listed: ListedHostSession | null, identities: readonly Identity[]): string {
  if (listed === null || typeof listed.owner !== "string") {
    return TEXT.noOwner;
  }
  return displayOf(listed.owner, identities);
}

function noteOf(listed: ListedHostSession | null, owner: string, chat: ChatState): string {
  if (listed === null) {
    return "";
  }
  const parts = [stateShown(listed, chat), owner];
  if (typeof listed.group === "string") {
    parts.push(listed.group);
  }
  return parts.join(SEPARATOR);
}

interface Shown {
  readonly folder: string;
  readonly title: string;
  readonly working: boolean;
}

function shownOf(listed: ListedHostSession | null, session: string, chat: ChatState): Shown {
  if (listed === null) {
    return { folder: "", title: session, working: false };
  }
  return { folder: listed.folder ?? "", title: listed.name, working: turnOf(listed, chat) === "working" };
}

function tabsOf(route: SessionRoute): readonly SessionTab[] {
  return [
    { current: route.tab === "chat", href: hrefOf({ ...route, tab: "chat" }), label: TEXT.chat },
    { current: route.tab === "terminal", href: hrefOf({ ...route, tab: "terminal" }), label: TEXT.terminal },
  ];
}

type ChatPlace = "hostSession" | "hostSessionBeside";

function useSessionOf(route: SessionRoute, place: ChatPlace): HostSessionView {
  const board = useBoardStore();
  const store = board.calls[place];
  const { host, session, tab } = route;
  const subscribe = useMemo(() => store.subscribe({ host, session }, tab), [store, host, session, tab]);
  const chat = useSyncExternalStore(subscribe, store.snapshot);
  const sessions = useSyncExternalStore(board.subscribeShowing("hostSessions"), () => board.snapshot().hostSessions);
  const identities = useSyncExternalStore(board.subscribeShowing("identities"), () => identityList(board.snapshot()));
  const me = loggedInName(board.snapshot()) ?? "";
  return useMemo(() => {
    const listed = sessions.find((found) => found.host === host && found.id === session) ?? null;
    const owner = ownerOf(listed, identities);
    return {
      ...shownOf(listed, session, chat),
      brief: briefOf(listed, chat),
      chat,
      listed,
      me,
      note: noteOf(listed, owner, chat),
      owner,
      place: { host, session },
      store,
      tabs: tabsOf(route),
    };
  }, [chat, host, identities, me, route, session, sessions, store]);
}

function useHostSession(route: SessionRoute): HostSessionView {
  return useSessionOf(route, "hostSession");
}

function useBesideSession(route: SessionRoute): HostSessionView {
  return useSessionOf(route, "hostSessionBeside");
}

export { type HostSessionView, useBesideSession, useHostSession };
