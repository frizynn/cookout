import { AgentGroupView } from "./agent-group.tsx";
import { ProfileLinks } from "./profile-links.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import { useSidebarAgents } from "./use-sidebar-agents.ts";

const TEXT = { none: "No agents yet." } as const;

const NONE = 0;

interface SidebarAgentsProps {
  readonly route: Route;
}

export function SidebarAgents(props: SidebarAgentsProps): ReactNode {
  const { route } = props;
  const groups = useSidebarAgents();
  return (
    <ProfileLinks route={route}>
      {groups.length === NONE && <p className="px-5 pt-4 text-xs text-muted-foreground">{TEXT.none}</p>}
      {groups.map((group) => (
        <AgentGroupView group={group} key={group.key} />
      ))}
    </ProfileLinks>
  );
}
