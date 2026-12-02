import { SegmentButton, SidebarTabs } from "../../design-system/layout.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = { agents: "Agents", channels: "Channels", tabs: "Show in the sidebar" } as const;

interface SidebarTabsViewProps {
  readonly layout: Layout;
}

export function SidebarTabsView(props: SidebarTabsViewProps): ReactNode {
  const { layout } = props;
  const { sidebarTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const handlePress = layout.showSidebarTab;
  return (
    <SidebarTabs label={TEXT.tabs}>
      <SegmentButton label={TEXT.channels} onPress={handlePress} pressed={sidebarTab === "channels"} value="channels" />
      <SegmentButton label={TEXT.agents} onPress={handlePress} pressed={sidebarTab === "agents"} value="agents" />
    </SidebarTabs>
  );
}
