import { HostedGroupView } from "./hosted-group.tsx";
import type { Layout } from "../../layout/index.ts";
import { ProfileLinks } from "./profile-links.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { SidebarFolds } from "./sidebar-folds.tsx";
import { useHostedAgents } from "./use-hosted-agents.ts";
import { useMemo } from "react";
import { useSidebarAgents } from "./use-sidebar-agents.ts";

const SEPARATOR = " · ";
const TEXT = { offline: "Offline" } as const;

interface SidebarAgentsProps {
  readonly route: Route;
  readonly layout: Layout;
}

interface Owned {
  readonly agents: readonly SidebarAgent[];
  readonly hosted: ReturnType<typeof useHostedAgents>;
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
  return { ...agent, detail: [...new Set(parts)].join(SEPARATOR) };
}

function ownedBy(owned: Owned): readonly SidebarAgent[] {
  const { agents, hosted, mine } = owned;
  return agents
    .filter((agent) => !agent.idle && (agent.owner === hosted.me) === mine)
    .map((agent) => shownWith(agent, ownerOf({ ...owned, agent })));
}

export function SidebarAgents(props: SidebarAgentsProps): ReactNode {
  const { route } = props;
  const hosted = useHostedAgents(route);
  const listed = useSidebarAgents();
  const { reporters } = hosted;
  const agents = useMemo(
    () => listed.flatMap((group) => group.agents).filter((agent) => !reporters.has(agent.name)),
    [listed, reporters],
  );
  const idle = useMemo(() => agents.filter((agent) => agent.idle).map((agent) => shownWith(agent, "")), [agents]);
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
      <SidebarFolds idle={idle} layout={props.layout} notices={hosted.notices} />
    </ProfileLinks>
  );
}
