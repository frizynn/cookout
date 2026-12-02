import { NavCardList, NavHeading, NavIdentityLink } from "../../design-system/layout.tsx";
import type { AgentGroup } from "./use-sidebar-agents.ts";
import { Pill } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { useProfileHref } from "./profile-base.ts";

interface AgentGroupViewProps {
  readonly group: AgentGroup;
}

export function AgentGroupView(props: AgentGroupViewProps): ReactNode {
  const { group } = props;
  const profileOf = useProfileHref();
  return (
    <>
      <NavHeading label={group.label}>
        <Pill count={group.agents.length} label={`${String(group.agents.length)} agents`} tone="quiet" />
      </NavHeading>
      <NavCardList label={group.label}>
        {group.agents.map((agent) => (
          <NavIdentityLink
            detail={agent.detail}
            href={profileOf(agent.name)}
            key={agent.name}
            name={agent.name}
            presence={agent.presence}
            shown={agent.shown}
          />
        ))}
      </NavCardList>
    </>
  );
}
