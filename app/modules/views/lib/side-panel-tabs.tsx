import type { Layout, PanelTab } from "../../layout/index.ts";
import { PanelTabs, SegmentButton } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const LABELS: Readonly<Record<PanelTab, string>> = {
  activity: "Activity",
  overview: "Overview",
  settings: "Settings",
};

interface SidePanelTabsProps {
  readonly label: string;
  readonly layout: Layout;
  readonly tabs: readonly PanelTab[];
  readonly tab: PanelTab;
}

export function SidePanelTabs(props: SidePanelTabsProps): ReactNode {
  const handlePress = props.layout.showPanelTab;
  return (
    <PanelTabs label={props.label}>
      {props.tabs.map((each) => (
        <SegmentButton
          key={each}
          label={LABELS[each]}
          onPress={handlePress}
          pressed={each === props.tab}
          value={each}
        />
      ))}
    </PanelTabs>
  );
}
