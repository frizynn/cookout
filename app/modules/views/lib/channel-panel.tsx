import type { Layout, PanelTab } from "../../layout/index.ts";
import type { ChannelName } from "../../sdk/index.ts";
import { ChannelPanelBody } from "./channel-panel-body.tsx";
import type { ReactNode } from "react";
import { SidePanel } from "../../design-system/layout.tsx";
import { SidePanelTabs } from "./side-panel-tabs.tsx";
import { hrefOf } from "../../paths/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = { close: "Close channel details", label: "Channel details", tabs: "Channel details tabs" } as const;

const TABS: readonly PanelTab[] = ["overview", "settings", "activity"];

interface ChannelPanelProps {
  readonly channel: ChannelName;
  readonly layout: Layout;
  readonly me: string;
}

export function ChannelPanel(props: ChannelPanelProps): ReactNode {
  const { channel, layout } = props;
  const { panelTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const handleClose = layout.closeChannelPanel;
  return (
    <SidePanel
      closeHref={hrefOf({ channel, name: "channel" })}
      closeLabel={TEXT.close}
      detail={`#${channel}`}
      edge={null}
      label={TEXT.label}
      onClose={handleClose}
    >
      <SidePanelTabs label={TEXT.tabs} layout={layout} tab={panelTab} tabs={TABS} />
      <ChannelPanelBody channel={channel} me={props.me} tab={panelTab} />
    </SidePanel>
  );
}
