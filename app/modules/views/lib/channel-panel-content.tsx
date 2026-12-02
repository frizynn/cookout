import { ChannelActivity } from "./channel-activity.tsx";
import { ChannelOverview } from "./channel-overview.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import type { ChannelPanelTab } from "../../layout/index.ts";
import { ChannelSettingsTab } from "./channel-settings-tab.tsx";
import type { ReactNode } from "react";

interface ChannelPanelContentProps {
  readonly panel: ChannelPanelState;
  readonly tab: ChannelPanelTab;
}

export function ChannelPanelContent(props: ChannelPanelContentProps): ReactNode {
  const { panel, tab } = props;
  if (tab === "settings") {
    return <ChannelSettingsTab panel={panel} />;
  }
  if (tab === "activity") {
    return <ChannelActivity channel={panel.channel} />;
  }
  return <ChannelOverview panel={panel} />;
}
