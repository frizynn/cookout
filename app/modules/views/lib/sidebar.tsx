import type { ComponentProps, ReactNode } from "react";
import { HOME, useSidebarState } from "./use-sidebar-state.ts";
import { Sidebar, SidebarFooter } from "../../design-system/layout.tsx";
import type { Identity } from "../../sdk/index.ts";
import type { Layout } from "../../layout/index.ts";
import { SIDEBAR } from "./sidebar-roving.ts";
import { SidebarContent } from "./sidebar-content.tsx";
import { SidebarSearchBox } from "./sidebar-search-box.tsx";
import { SidebarSettings } from "./sidebar-settings.tsx";
import { sidebarEdge } from "./sidebar-edge.ts";

const TEXT = { name: "cookout" } as const;

interface SidebarProps
  extends Pick<ComponentProps<typeof SidebarContent>, "creation" | "keymap" | "route" | "unread">,
    Pick<ComponentProps<typeof SidebarSearchBox>, "identities" | "search"> {
  readonly identity: Identity;
  readonly layout: Layout;
}

export function SidebarView(props: SidebarProps): ReactNode {
  const { layout } = props;
  const { handleFollow, state } = useSidebarState(layout);
  const handleToggleCollapsed = layout.toggleCollapsed;
  return (
    <Sidebar
      collapsed={state.collapsed}
      edge={sidebarEdge({ layout, width: state.sidebarWidth })}
      home={HOME}
      label={SIDEBAR}
      onFollowHome={handleFollow}
      onToggleCollapsed={handleToggleCollapsed}
      open={state.sidebar}
      title={TEXT.name}
    >
      <SidebarSearchBox identities={props.identities} keymap={props.keymap} search={props.search} />
      <SidebarContent
        creation={props.creation}
        keymap={props.keymap}
        layout={layout}
        me={props.identity.name}
        onFollow={handleFollow}
        route={props.route}
        unread={props.unread}
      />
      <SidebarFooter onFollow={handleFollow}>
        <SidebarSettings identity={props.identity} route={props.route} />
      </SidebarFooter>
    </Sidebar>
  );
}
