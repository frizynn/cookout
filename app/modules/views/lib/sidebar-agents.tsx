import { AgentGroupView } from "./agent-group.tsx";
import { HostedGroupView } from "./hosted-group.tsx";
import { ProfileLinks } from "./profile-links.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import { useHostedAgents } from "./use-hosted-agents.ts";
import { useSidebarAgents } from "./use-sidebar-agents.ts";

interface SidebarAgentsProps {
  readonly route: Route;
}

export function SidebarAgents(props: SidebarAgentsProps): ReactNode {
  const { route } = props;
  const groups = useSidebarAgents();
  const hosted = useHostedAgents(route);
  return (
    <ProfileLinks route={route}>
      {hosted.groups.map((group) => (
        <HostedGroupView group={group} key={group.key} newHref={hosted.newHref} />
      ))}
      {groups.map((group) => (
        <AgentGroupView group={group} key={group.key} />
      ))}
    </ProfileLinks>
  );
}
