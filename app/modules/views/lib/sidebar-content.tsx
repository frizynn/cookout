import type { ComponentProps, ReactNode } from "react";
import type { Layout } from "../../layout/index.ts";
import { SidebarAgents } from "./sidebar-agents.tsx";
import { SidebarBody } from "../../design-system/layout.tsx";
import { SidebarLinks } from "./sidebar-links.tsx";
import { SidebarTabsView } from "./sidebar-tabs-view.tsx";
import { useSidebarCounts } from "./use-unread-levels.ts";
import { useSyncExternalStore } from "react";

type SidebarContentProps = Omit<ComponentProps<typeof SidebarLinks>, "counts"> & {
  readonly layout: Layout;
  readonly me: string;
  readonly onFollow: () => void;
};

export function SidebarContent(props: SidebarContentProps): ReactNode {
  const { layout, route } = props;
  const { sidebarTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const counts = useSidebarCounts({ me: props.me });
  const handleFollow = props.onFollow;
  return (
    <>
      <SidebarTabsView inbox={counts.inbox} layout={layout} onFollow={handleFollow} route={route} />
      <SidebarBody onFollow={handleFollow}>
        {sidebarTab === "agents" && <SidebarAgents route={route} />}
        {sidebarTab === "channels" && (
          <SidebarLinks
            counts={counts.channels}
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
