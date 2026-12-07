import type { ComponentProps, ReactNode } from "react";
import type { Layout } from "../../layout/index.ts";
import { SidebarAgents } from "./sidebar-agents.tsx";
import { SidebarBody } from "../../design-system/layout.tsx";
import { SidebarLinks } from "./sidebar-links.tsx";
import { SidebarSessions } from "./sidebar-sessions.tsx";
import { SidebarTabsView } from "./sidebar-tabs-view.tsx";
import { useSyncExternalStore } from "react";

type SidebarContentProps = ComponentProps<typeof SidebarLinks> & {
  readonly layout: Layout;
  readonly me: string;
  readonly onFollow: () => void;
};

export function SidebarContent(props: SidebarContentProps): ReactNode {
  const { layout, route } = props;
  const { sidebarTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const handleFollow = props.onFollow;
  return (
    <>
      <SidebarTabsView layout={layout} />
      <SidebarBody onFollow={handleFollow}>
        {sidebarTab === "sessions" && <SidebarSessions layout={layout} route={route} />}
        {sidebarTab === "bots" && <SidebarAgents layout={layout} route={route} />}
        {sidebarTab === "channels" && (
          <SidebarLinks
            counts={props.counts}
            creation={props.creation}
            keymap={props.keymap}
            me={props.me}
            route={route}
            unread={props.unread}
          />
        )}
      </SidebarBody>
    </>
  );
}
