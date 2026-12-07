import { NavIdentityLink } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { useProfileHref } from "./profile-base.ts";

interface HostedGroupAgentsProps {
  readonly agents: readonly SidebarAgent[];
}

export function HostedGroupAgents(props: HostedGroupAgentsProps): ReactNode {
  const profileOf = useProfileHref();
  return props.agents.map((agent) => (
    <NavIdentityLink
      detail={agent.detail}
      href={profileOf(agent.name)}
      key={agent.name}
      name={agent.name}
      presence={agent.presence}
      shown={agent.shown}
    />
  ));
}
