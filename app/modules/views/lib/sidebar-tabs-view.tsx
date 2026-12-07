import { SegmentButton, SidebarTabs } from "../../design-system/layout.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = { bots: "Bots", channels: "Channels", sessions: "Sessions", tabs: "Show in the sidebar" } as const;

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
      <SegmentButton label={TEXT.sessions} onPress={handlePress} pressed={sidebarTab === "sessions"} value="sessions" />
      <SegmentButton label={TEXT.bots} onPress={handlePress} pressed={sidebarTab === "bots"} value="bots" />
    </SidebarTabs>
  );
}
