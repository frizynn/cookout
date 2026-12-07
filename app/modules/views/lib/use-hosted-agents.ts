import type { CookoutEvent, Identity } from "../../sdk/index.ts";
import { agoIn, zoneOf } from "../../format/index.ts";
import { identityList, loggedInName } from "../../board/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { Route } from "../../paths/index.ts";
import { hrefOf } from "../../paths/index.ts";
import { useBoardStore } from "./use-board.ts";

type ListedHostSession = Extract<CookoutEvent, { readonly type: "host-sessions" }>["hostSessions"][number];

const TEXT = {
  last: (when: string) => `Último aviso ${when}`,
  mine: "My bots",
  never: "Nunca publicó",
  paused: "Paused",
  team: "Team's bots",
} as const;
const SEPARATOR = " · ";

interface HostedRow {
  readonly key: string;
  readonly shown: string;
  readonly detail: string;
  readonly face: string;
  readonly href: string;
  readonly current: boolean;
  readonly state: string | null;
}

interface HostedGroup {
  readonly key: "mine" | "team";
  readonly label: string;
  readonly rows: readonly HostedRow[];
}

interface HostedList {
  readonly groups: readonly HostedGroup[];
  readonly newHref: string | null;
  readonly notices: readonly HostedRow[];
  readonly reporters: ReadonlySet<string>;
  readonly me: string;
  readonly names: ReadonlyMap<string, string>;
}

interface Shaping {
  readonly sessions: readonly ListedHostSession[];
  readonly identities: readonly Identity[];
  readonly me: string;
  readonly route: Route;
}

function isOpen(route: Route, session: ListedHostSession): boolean {
  return route.name === "hosted" && route.host === session.host && route.agent === session.id;
}

function stateOf(session: ListedHostSession): string | null {
  if (session.paused === true) {
    return TEXT.paused;
  }
  return null;
}

interface RowMaking {
  readonly session: ListedHostSession;
  readonly names: ReadonlyMap<string, string>;
  readonly mine: boolean;
  readonly route: Route;
}

function ownerOf({ mine, names, session }: RowMaking): readonly string[] {
  if (mine || typeof session.owner !== "string") {
    return [];
  }
  return [names.get(session.owner) ?? session.owner];
}

function postedOf(session: ListedHostSession): string {
  if (typeof session.posted !== "string" || session.posted === "") {
    return TEXT.never;
  }
  return TEXT.last(agoIn({ iso: session.posted, timeZone: zoneOf("") }));
}

function detailOf(making: RowMaking): string {
  const { session } = making;
  if (typeof session.notices === "string") {
    return [postedOf(session), session.notices].join(SEPARATOR);
  }
  const description = making.session.description ?? "";
  return [...ownerOf(making), description].filter((part) => part !== "").join(SEPARATOR);
}

function rowOf(making: RowMaking): HostedRow {
  const { route, session } = making;
  return {
    current: isOpen(route, session),
    detail: detailOf(making),
    face: session.avatar ?? session.id,
    href: hrefOf({ agent: session.id, host: session.host, name: "hosted", section: "chat" }),
    key: `${session.host}/${session.id}`,
    shown: session.name,
    state: stateOf(session),
  };
}

function newHrefOf(sessions: readonly ListedHostSession[]): string | null {
  const maker = sessions.find((session) => session.kind === "maker") ?? null;
  if (maker === null) {
    return null;
  }
  return hrefOf({ agent: maker.id, host: maker.host, name: "hosted", section: "settings" });
}

function listOf({ identities, me, route, sessions }: Shaping): HostedList {
  const names = new Map(identities.map((identity) => [identity.name, identity.displayName ?? identity.name]));
  const listed = sessions
    .filter((session) => session.kind === "hosted")
    .toSorted((first, second) => first.name.localeCompare(second.name));
  const hosted = listed.filter((session) => typeof session.notices !== "string");
  const notices = listed
    .filter((session) => typeof session.notices === "string")
    .map((session) => rowOf({ mine: true, names, route, session }));
  const mine = hosted
    .filter((session) => session.owner === me)
    .map((session) => rowOf({ mine: true, names, route, session }));
  const team = hosted
    .filter((session) => session.owner !== me)
    .map((session) => rowOf({ mine: false, names, route, session }));
  const groups: HostedGroup[] = [
    { key: "mine", label: TEXT.mine, rows: mine },
    { key: "team", label: TEXT.team, rows: team },
  ];
  const reporters = new Set(sessions.map((session) => session.reportedBy));
  return { groups, me, names, newHref: newHrefOf(sessions), notices, reporters };
}

function useHostedAgents(route: Route): HostedList {
  const store = useBoardStore();
  const sessions = useSyncExternalStore(store.subscribeShowing("hostSessions"), () => store.snapshot().hostSessions);
  const identities = useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
  const me = loggedInName(store.snapshot()) ?? "";
  return useMemo(() => listOf({ identities, me, route, sessions }), [identities, me, route, sessions]);
}

export { type HostedGroup, type HostedList, type HostedRow, useHostedAgents };
