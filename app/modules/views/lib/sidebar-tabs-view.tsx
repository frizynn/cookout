import { SegmentButton, SidebarTabs } from "../../design-system/layout.tsx";
import { InboxLink } from "./inbox-link.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import type { UnreadCounts } from "../../unread/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = { agents: "Agents", channels: "Channels", tabs: "Show in the sidebar" } as const;

interface SidebarTabsViewProps {
  readonly layout: Layout;
  readonly route: Route;
  readonly inbox: UnreadCounts;
  readonly onFollow: () => void;
}

export function SidebarTabsView(props: SidebarTabsViewProps): ReactNode {
  const { layout } = props;
  const { sidebarTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const handlePress = layout.showSidebarTab;
  const handleFollow = props.onFollow;
  return (
    <SidebarTabs label={TEXT.tabs} onFollow={handleFollow}>
      <SegmentButton label={TEXT.channels} onPress={handlePress} pressed={sidebarTab === "channels"} value="channels" />
      <SegmentButton label={TEXT.agents} onPress={handlePress} pressed={sidebarTab === "agents"} value="agents" />
      <InboxLink active={props.route.name === "inbox"} counts={props.inbox} />
    </SidebarTabs>
  );
}
