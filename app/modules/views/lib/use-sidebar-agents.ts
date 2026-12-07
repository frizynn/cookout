import type { Identity, Presence } from "../../sdk/index.ts";
import { shownIn, usePresences } from "./use-presence.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { PresenceShown } from "./use-presence.ts";
import type { Presences } from "../../board/index.ts";
import { identityList } from "../../board/index.ts";
import { isUnreachable } from "./trigger-presence.ts";
import { isWithinDays } from "../../format/index.ts";
import { useBoardStore } from "./use-board.ts";

const TEXT = {
  offline: "Offline",
  online: "Online",
  unreachable: "Unreachable",
  wakes: "Wakes on mention",
} as const;

type AgentGroupKey = keyof typeof TEXT;

const ORDER: readonly AgentGroupKey[] = ["online", "wakes", "unreachable", "offline"];

interface SidebarAgent {
  readonly name: Identity["name"];
  readonly owner: string;
  readonly shown: string;
  readonly detail: string;
  readonly presence: PresenceShown | null;
  readonly idle: boolean;
}

interface AgentGroup {
  readonly key: AgentGroupKey;
  readonly label: string;
  readonly agents: readonly SidebarAgent[];
}

const NONE = 0;
const IDLE_DAYS = 7;

function lastAlive(presence: Presence | null, identity: Identity): string {
  if (presence === null || typeof presence.lastSeenAt !== "string") {
    return identity.createdAt;
  }
  return presence.lastSeenAt;
}

function isOnline(presence: Presence | null): boolean {
  if (presence === null) {
    return false;
  }
  return presence.online;
}

function isIdle(presence: Presence | null, identity: Identity): boolean {
  return !isOnline(presence) && !isWithinDays({ days: IDLE_DAYS, iso: lastAlive(presence, identity) });
}

interface Among {
  readonly listed: readonly Identity[];
  readonly presences: Presences;
}

function onlineGroup(presence: Presence): AgentGroupKey {
  if (presence.wakesOnMention === true) {
    return "wakes";
  }
  return "online";
}

function groupOf(presence: Presence | null): AgentGroupKey {
  if (presence === null) {
    return "offline";
  }
  if (presence.online) {
    return onlineGroup(presence);
  }
  if (isUnreachable(presence)) {
    return "unreachable";
  }
  return "offline";
}

function isListedAgent(identity: Identity): boolean {
  return (
    identity.kind === "agent" &&
    identity.deactivated !== true &&
    identity.handler !== true &&
    identity.hostReporter !== true
  );
}

function detailOf(identity: Identity, presence: PresenceShown | null): string {
  if (identity.kind === "agent" && typeof identity.description === "string") {
    return identity.description;
  }
  if (presence === null) {
    return TEXT.offline;
  }
  return presence.label;
}

function ownerName(identity: Identity): string {
  if (identity.kind === "agent") {
    return identity.owner;
  }
  return "";
}

interface AgentAmong {
  readonly identity: Identity;
  readonly presences: Presences;
}

function agentOf({ identity, presences }: AgentAmong): SidebarAgent {
  const presence = shownIn({ identity, presences });
  return {
    detail: detailOf(identity, presence),
    idle: isIdle(presences.get(identity.name) ?? null, identity),
    name: identity.name,
    owner: ownerName(identity),
    presence,
    shown: identity.displayName ?? identity.name,
  };
}

function agentGroups({ listed, presences }: Among): readonly AgentGroup[] {
  const agents = listed.filter((identity) => isListedAgent(identity));
  return ORDER.flatMap((key) => {
    const shown = agents
      .filter((identity) => groupOf(presences.get(identity.name) ?? null) === key)
      .map((identity) => agentOf({ identity, presences }));
    if (shown.length === NONE) {
      return [];
    }
    return [{ agents: shown, key, label: TEXT[key] }];
  });
}

function useSidebarAgents(): readonly AgentGroup[] {
  const store = useBoardStore();
  const listed = useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
  const presences = usePresences();
  return useMemo(() => agentGroups({ listed, presences }), [listed, presences]);
}

export { type AgentGroup, type SidebarAgent, agentOf as sidebarAgentOf, isListedAgent, useSidebarAgents };
