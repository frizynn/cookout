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
  const onInbox = props.route.name === "inbox";
  const channels = sidebarTab === "channels" && !onInbox;
  const agents = sidebarTab === "agents" && !onInbox;
  return (
    <SidebarTabs label={TEXT.tabs} onFollow={handleFollow}>
      <SegmentButton label={TEXT.channels} onPress={handlePress} pressed={channels} value="channels" />
      <SegmentButton label={TEXT.agents} onPress={handlePress} pressed={agents} value="agents" />
      <InboxLink active={onInbox} counts={props.inbox} />
    </SidebarTabs>
  );
}
