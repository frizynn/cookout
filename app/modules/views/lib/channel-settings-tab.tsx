import type { ChannelPanelState } from "./use-channel-panel.ts";
import { PanelDelete } from "./panel-delete.tsx";
import { PanelGeneral } from "./panel-general.tsx";
import { PanelLimits } from "./panel-limits.tsx";
import { PanelNotices } from "./panel-notices.tsx";
import { PanelRoutingCard } from "./panel-routing-card.tsx";
import type { ReactNode } from "react";

interface ChannelSettingsTabProps {
  readonly panel: ChannelPanelState;
}

export function ChannelSettingsTab(props: ChannelSettingsTabProps): ReactNode {
  const { panel } = props;
  return (
    <>
      <PanelGeneral panel={panel} />
      <PanelRoutingCard panel={panel} />
      <PanelNotices channel={panel.channel} />
      <PanelLimits admin={panel.admin} />
      {panel.admin && <PanelDelete channel={panel.channel} />}
    </>
  );
}
