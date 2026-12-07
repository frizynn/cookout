import { HostedGroupView } from "./hosted-group.tsx";
import type { HostedList } from "./use-hosted-agents.ts";
import { ProfileLinks } from "./profile-links.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { useHostedAgents } from "./use-hosted-agents.ts";
import { useSidebarAgents } from "./use-sidebar-agents.ts";

const SEPARATOR = " · ";
const TEXT = { offline: "Offline" } as const;

interface SidebarAgentsProps {
  readonly route: Route;
}

interface Owned {
  readonly agents: readonly SidebarAgent[];
  readonly hosted: HostedList;
  readonly mine: boolean;
}

function stateOf(agent: SidebarAgent): string {
  if (agent.presence === null) {
    return TEXT.offline;
  }
  return agent.presence.label;
}

function ownerOf({ agent, hosted, mine }: Owned & { readonly agent: SidebarAgent }): string {
  if (mine) {
    return "";
  }
  return hosted.names.get(agent.owner) ?? agent.owner;
}

function shownWith(agent: SidebarAgent, owner: string): SidebarAgent {
  const parts = [stateOf(agent), owner, agent.detail].filter((part) => part !== "");
  return {
    detail: [...new Set(parts)].join(SEPARATOR),
    name: agent.name,
    owner: agent.owner,
    presence: agent.presence,
    shown: agent.shown,
  };
}

function ownedBy(owned: Owned): readonly SidebarAgent[] {
  const { agents, hosted, mine } = owned;
  return agents
    .filter((agent) => (agent.owner === hosted.me) === mine)
    .map((agent) => shownWith(agent, ownerOf({ ...owned, agent })));
}

export function SidebarAgents(props: SidebarAgentsProps): ReactNode {
  const { route } = props;
  const agents = useSidebarAgents().flatMap((group) => group.agents);
  const hosted = useHostedAgents(route);
  return (
    <ProfileLinks route={route}>
      {hosted.groups.map((group) => (
        <HostedGroupView
          agents={ownedBy({ agents, hosted, mine: group.key === "mine" })}
          group={group}
          key={group.key}
          newHref={hosted.newHref}
        />
      ))}
    </ProfileLinks>
  );
}
