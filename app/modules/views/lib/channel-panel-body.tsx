import type { ChannelName } from "../../sdk/index.ts";
import { ChannelPanelContent } from "./channel-panel-content.tsx";
import type { ChannelPanelTab } from "../../layout/index.ts";
import { PanelStack } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { RoutingSaveBar } from "./routing-save-bar.tsx";
import { useChannelPanel } from "./use-channel-panel.ts";

interface ChannelPanelBodyProps {
  readonly channel: ChannelName;
  readonly me: string;
  readonly tab: ChannelPanelTab;
}

export function ChannelPanelBody(props: ChannelPanelBodyProps): ReactNode {
  const panel = useChannelPanel(props);
  return (
    <>
      <PanelStack>
        <ChannelPanelContent panel={panel} tab={props.tab} />
      </PanelStack>
      {panel.admin && panel.routing.edited && <RoutingSaveBar routing={panel.routing} />}
    </>
  );
}
