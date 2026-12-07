import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import type {
  HostedActivity,
  HostedMemory,
  HostedPage,
  HostedPermissions,
  HostedSkills,
  HostedTask,
} from "../../agent-sessions/hosted-agents.ts";
import type { HostedRoute, HostedSection } from "../../paths/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import { hrefOf } from "../../paths/index.ts";
import { identityList } from "../../board/index.ts";
import { useBoardStore } from "./use-board.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

type BoardStore = ReturnType<typeof useBoardStore>;

type PagesStore = BoardStore["calls"]["hosted"];

type PageState = ReturnType<PagesStore["snapshot"]>;

type HostedFile = NonNullable<PageState["file"]>;

const TEXT = {
  activity: "Activity",
  chat: "Chat",
  memory: "Memory",
  noOwner: "Team",
  paused: "Paused",
  permissions: "Permissions",
  settings: "Settings",
  skills: "Skills",
  tasks: "Tasks",
  working: "Working",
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
}

const OPTIONAL = ["tasks", "memory", "skills", "permissions", "activity"] as const;

function isMaker(listed: ListedHostSession | null): boolean {
  if (listed === null) {
    return false;
  }
  return listed.kind === "maker";
}

function shownSections(page: HostedPage | null, maker: boolean): readonly HostedSection[] {
  if (maker) {
    return ["settings"];
  }
  if (page === null) {
    return ["chat", "settings"];
  }
  const missing: readonly string[] = page.missing ?? [];
  return ["chat", "settings", ...OPTIONAL.filter((section) => section in page || missing.includes(section))];
}

interface HostedParts {
  readonly tasks: readonly HostedTask[];
  readonly memory: HostedMemory | null;
  readonly skills: HostedSkills | null;
  readonly permissions: HostedPermissions | null;
  readonly activity: readonly HostedActivity[];
}

function listsOf(page: HostedPage): Pick<HostedParts, "activity" | "tasks"> {
  return { activity: page.activity ?? [], tasks: page.tasks ?? [] };
}

function cardsOf(page: HostedPage): Pick<HostedParts, "memory" | "permissions" | "skills"> {
  return { memory: page.memory ?? null, permissions: page.permissions ?? null, skills: page.skills ?? null };
}

function partsOf(page: HostedPage | null): HostedParts {
  if (page === null) {
    return { activity: [], memory: null, permissions: null, skills: null, tasks: [] };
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

function ownerShown(listed: ListedHostSession, identities: readonly Identity[]): string {
  for (const identity of identities) {
    if (identity.name === listed.owner) {
      return identity.displayName ?? identity.name;
    }
  }
  return listed.owner ?? TEXT.noOwner;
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

function noteOf(listed: ListedHostSession | null, identities: readonly Identity[]): string {
  if (listed === null) {
    return "";
  }
  const parts: string[] = [ownerShown(listed, identities)];
  if (listed.paused === true) {
    parts.push(TEXT.paused);
  }
  if (listed.state === "working") {
    parts.push(TEXT.working);
  }
  return parts.join(SEPARATOR);
}

function useHosted(route: HostedRoute): HostedView {
  const board = useBoardStore();
  const store = board.calls.hosted;
  const { agent, host } = route;
  const subscribe = useMemo(() => store.subscribe({ host, session: agent }), [store, host, agent]);
  const state = useSyncExternalStore(subscribe, store.snapshot);
  const sessions = useSyncExternalStore(board.subscribeShowing("hostSessions"), () => board.snapshot().hostSessions);
  const identities = useSyncExternalStore(board.subscribeShowing("identities"), () => identityList(board.snapshot()));
  return useMemo(() => {
    const listed = sessions.find((found) => found.host === host && found.id === agent) ?? null;
    const maker = isMaker(listed);
    return {
      ...namedOf(listed, agent),
      ...partsOf(state.page),
      listed,
      maker,
      note: noteOf(listed, identities),
      page: state.page,
      route,
      state,
      store,
      tabs: tabsOf(route, shownSections(state.page, maker)),
    };
  }, [agent, host, identities, route, sessions, state, store]);
}

export { type HostedFile, type HostedView, useHosted };
