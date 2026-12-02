import { PanelGroup, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import { PanelOwnerField } from "./panel-owner-field.tsx";
import { PanelRouterRows } from "./panel-router-rows.tsx";
import type { ReactNode } from "react";

const TEXT = {
  label: "Routing",
  more: "Router URL and fallback wake",
  moreHint: "An admin sets them in the channel's Settings, the gear in its header",
} as const;

interface PanelRoutingCardProps {
  readonly panel: ChannelPanelState;
}

export function PanelRoutingCard(props: PanelRoutingCardProps): ReactNode {
  const { panel } = props;
  return (
    <PanelGroup label={TEXT.label}>
      <PanelOwnerField panel={panel} />
      <PanelRouterRows routing={panel.routing} />
      {panel.admin && <PanelRow detail={TEXT.moreHint} title={TEXT.more} />}
    </PanelGroup>
  );
}
