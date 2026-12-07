import type { Identity } from "../../sdk/index.ts";
import type { PresenceShown } from "./use-presence.ts";
import type { Presences } from "../../board/index.ts";
import { shownIn } from "./use-presence.ts";

const TEXT = { offline: "Offline" } as const;

interface SidebarAgent {
  readonly name: Identity["name"];
  readonly shown: string;
  readonly detail: string;
  readonly presence: PresenceShown | null;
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

interface AgentAmong {
  readonly identity: Identity;
  readonly presences: Presences;
}

function agentOf({ identity, presences }: AgentAmong): SidebarAgent {
  const presence = shownIn({ identity, presences });
  return {
    detail: detailOf(identity, presence),
    name: identity.name,
    presence,
    shown: identity.displayName ?? identity.name,
  };
}

export { type SidebarAgent, agentOf as sidebarAgentOf, isListedAgent };
