import type { ChannelPanelTab, Layout } from "../../layout/index.ts";
import { PanelTabs, SegmentButton } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TABS: readonly { readonly tab: ChannelPanelTab; readonly label: string }[] = [
  { label: "Overview", tab: "overview" },
  { label: "Settings", tab: "settings" },
  { label: "Activity", tab: "activity" },
];

const TEXT = { tabs: "Channel details tabs" } as const;

interface ChannelPanelTabsProps {
  readonly layout: Layout;
  readonly tab: ChannelPanelTab;
}

export function ChannelPanelTabs(props: ChannelPanelTabsProps): ReactNode {
  const handlePress = props.layout.showChannelPanelTab;
  return (
    <PanelTabs label={TEXT.tabs}>
      {TABS.map((each) => (
        <SegmentButton
          key={each.tab}
          label={each.label}
          onPress={handlePress}
          pressed={each.tab === props.tab}
          value={each.tab}
        />
      ))}
    </PanelTabs>
  );
}
