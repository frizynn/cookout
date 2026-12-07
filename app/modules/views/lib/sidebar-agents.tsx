import { HostedGroupView } from "./hosted-group.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import { SidebarFolds } from "./sidebar-folds.tsx";
import { useHostedAgents } from "./use-hosted-agents.ts";

interface SidebarAgentsProps {
  readonly route: Route;
}

export function SidebarAgents(props: SidebarAgentsProps): ReactNode {
  const hosted = useHostedAgents(props.route);
  return (
    <>
      {hosted.groups.map((group) => (
        <HostedGroupView group={group} key={group.key} newHref={hosted.newHref} />
      ))}
      <SidebarFolds notices={hosted.notices} />
    </>
  );
}
