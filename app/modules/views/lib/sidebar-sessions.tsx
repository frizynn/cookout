import { HostSessionsGroup } from "./host-sessions-group.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";

interface SidebarSessionsProps {
  readonly layout: Layout;
  readonly route: Route;
}

export function SidebarSessions(props: SidebarSessionsProps): ReactNode {
  return <HostSessionsGroup layout={props.layout} route={props.route} />;
}
