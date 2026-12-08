import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import type {
  HostedActivity,
  HostedConversation,
  HostedMemory,
  HostedPage,
  HostedPending,
  HostedPermissions,
  HostedSkills,
  HostedTask,
  HostedUsage,
} from "../../agent-sessions/hosted-agents.ts";
import type { HostedRoute, HostedSection } from "../../paths/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import { hrefOf } from "../../paths/index.ts";
import { identityList } from "../../board/index.ts";
import { useBoardStore } from "./use-board.ts";
import { zoneOf } from "../../format/index.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

type BoardStore = ReturnType<typeof useBoardStore>;

type PagesStore = BoardStore["calls"]["hosted"];

type PageState = ReturnType<PagesStore["snapshot"]>;

type HostedFile = NonNullable<PageState["file"]>;

const TEXT = {
  activity: "Actividad",
  chat: "Chat",
  memory: "Memoria",
  noOwner: "Equipo",
  paused: "Pausado",
  permissions: "Permisos",
  settings: "Ajustes",
  skills: "Skills",
  tasks: "Tareas",
  working: "Trabajando",
} as const;

const SEPARATOR = " · ";

interface HostedTab {
  readonly label: string;
  readonly href: string;
  readonly current: boolean;
}

interface HostedView extends HostedParts {
  readonly route: HostedRoute;
  readonly listed: ListedHostSession | null;
  readonly maker: boolean;
  readonly title: string;
  readonly note: string;
  readonly description: string;
  readonly tabs: readonly HostedTab[];
  readonly state: PageState;
  readonly page: HostedPage | null;
  readonly store: PagesStore;
  readonly face: string;
  readonly zone: string;
  readonly editable: boolean;
}

const OPTIONAL = ["tasks", "memory", "skills", "permissions", "activity"] as const;

function isMaker(listed: ListedHostSession | null): boolean {
  if (listed === null) {
    return false;
  }
  return listed.kind === "maker";
}

function makerSections(page: HostedPage | null): readonly HostedSection[] {
  if (page === null || !("activity" in page)) {
    return ["settings"];
  }
  return ["settings", "activity"];
}

function shownSections(page: HostedPage | null, maker: boolean): readonly HostedSection[] {
  if (maker) {
    return makerSections(page);
  }
  if (page === null) {
    return ["chat", "settings"];
  }
  const missing: readonly string[] = page.missing ?? [];
  return ["chat", "settings", ...OPTIONAL.filter((section) => section in page || missing.includes(section))];
}

interface HostedParts {
  readonly tasks: readonly HostedTask[];
  readonly conversations: readonly HostedConversation[];
  readonly pending: readonly HostedPending[];
  readonly usage: HostedUsage | null;
  readonly memory: HostedMemory | null;
  readonly skills: HostedSkills | null;
  readonly permissions: HostedPermissions | null;
  readonly activity: readonly HostedActivity[];
}

function listsOf(page: HostedPage): Pick<HostedParts, "activity" | "conversations" | "pending" | "tasks"> {
  return {
    activity: page.activity ?? [],
    conversations: page.conversations ?? [],
    pending: page.pending ?? [],
    tasks: page.tasks ?? [],
  };
}

function cardsOf(page: HostedPage): Pick<HostedParts, "memory" | "permissions" | "skills" | "usage"> {
  return {
    memory: page.memory ?? null,
    permissions: page.permissions ?? null,
    skills: page.skills ?? null,
    usage: page.usage ?? null,
  };
}

function partsOf(page: HostedPage | null): HostedParts {
  if (page === null) {
    return {
      activity: [],
      conversations: [],
      memory: null,
      pending: [],
      permissions: null,
      skills: null,
      tasks: [],
      usage: null,
    };
  }
  return { ...listsOf(page), ...cardsOf(page) };
}

function tabsOf(route: HostedRoute, sections: readonly HostedSection[]): readonly HostedTab[] {
  return sections.map((section) => ({
    current: route.section === section,
    href: hrefOf({ ...route, section }),
    label: TEXT[section],
  }));
}

interface OwnerShown {
  readonly listed: ListedHostSession;
  readonly identities: readonly Identity[];
  readonly fallback: string;
}

function ownerShown({ fallback, identities, listed }: OwnerShown): string {
  for (const identity of identities) {
    if (identity.name === listed.owner) {
      return identity.displayName ?? identity.name;
    }
  }
  return listed.owner ?? fallback;
}

interface Named {
  readonly title: string;
  readonly description: string;
}

function namedOf(listed: ListedHostSession | null, agent: string): Named {
  if (listed === null) {
    return { description: "", title: agent };
  }
  return { description: listed.description ?? "", title: listed.name };
}

function pageFace(page: HostedPage | null): string {
  if (page === null) {
    return "";
  }
  return page.settings.avatar ?? "";
}

function listedFace(listed: ListedHostSession | null): string {
  if (listed === null) {
    return "";
  }
  return listed.avatar ?? "";
}

function faceOf(listed: ListedHostSession | null, page: HostedPage | null, agent: string): string {
  return [pageFace(page), listedFace(listed)].find((face) => face !== "") ?? agent;
}

interface Editing {
  readonly listed: ListedHostSession | null;
  readonly identities: readonly Identity[];
  readonly me: string | null;
}

function editableBy({ identities, listed, me }: Editing): boolean {
  if (listed === null || me === null) {
    return false;
  }
  return listed.owner === me || identities.some((each) => each.name === me && each.admin);
}

function zoneIn(page: HostedPage | null): string {
  if (page === null) {
    return zoneOf("");
  }
  return zoneOf(page.timeZone ?? "");
}

interface NoteOf {
  readonly listed: ListedHostSession | null;
  readonly identities: readonly Identity[];
  readonly page: HostedPage | null;
}

function pageOwner(page: HostedPage | null): string {
  if (page === null) {
    return TEXT.noOwner;
  }
  return page.settings.owner ?? TEXT.noOwner;
}

function noteOf({ identities, listed, page }: NoteOf): string {
  if (listed === null) {
    return "";
  }
  const parts: string[] = [ownerShown({ fallback: pageOwner(page), identities, listed })];
  if (listed.paused === true) {
    parts.push(TEXT.paused);
  }
  if (listed.state === "working") {
    parts.push(TEXT.working);
  }
  return parts.join(SEPARATOR);
}

function meOf(session: ReturnType<BoardStore["session"]["snapshot"]>): string | null {
  if (session.status !== "logged-in") {
    return null;
  }
  return session.identity.name;
}

function useHosted(route: HostedRoute): HostedView {
  const board = useBoardStore();
  const store = board.calls.hosted;
  const { agent, host } = route;
  const subscribe = useMemo(() => store.subscribe({ host, session: agent }), [store, host, agent]);
  const state = useSyncExternalStore(subscribe, store.snapshot);
  const sessions = useSyncExternalStore(board.subscribeShowing("hostSessions"), () => board.snapshot().hostSessions);
  const identities = useSyncExternalStore(board.subscribeShowing("identities"), () => identityList(board.snapshot()));
  const me = useSyncExternalStore(board.session.subscribe, () => meOf(board.session.snapshot()));
  return useMemo(() => {
    const listed = sessions.find((found) => found.host === host && found.id === agent) ?? null;
    const maker = isMaker(listed);
    return {
      ...namedOf(listed, agent),
      ...partsOf(state.page),
      editable: editableBy({ identities, listed, me }),
      face: faceOf(listed, state.page, agent),
      listed,
      maker,
      note: noteOf({ identities, listed, page: state.page }),
      page: state.page,
      route,
      state,
      store,
      tabs: tabsOf(route, shownSections(state.page, maker)),
      zone: zoneIn(state.page),
    };
  }, [agent, host, identities, me, route, sessions, state, store]);
}

export { type HostedFile, type HostedView, useHosted };
