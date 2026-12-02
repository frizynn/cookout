import { NavIdentityLink, NavList, PanelGroup } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { useProfileHref } from "./profile-base.ts";

const TEXT = { label: "Agents in this channel" } as const;

interface ChannelAgentsGroupProps {
  readonly agents: readonly SidebarAgent[];
}

export function ChannelAgentsGroup(props: ChannelAgentsGroupProps): ReactNode {
  const profileOf = useProfileHref();
  return (
    <PanelGroup label={TEXT.label}>
      <NavList label={TEXT.label}>
        {props.agents.map((agent) => (
          <NavIdentityLink
            detail={agent.detail}
            href={profileOf(agent.name)}
            key={agent.name}
            name={agent.name}
            presence={agent.presence}
            shown={agent.shown}
          />
        ))}
      </NavList>
    </PanelGroup>
  );
}
