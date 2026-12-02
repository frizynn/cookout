import type { ChannelName } from "../../sdk/index.ts";
import { ChannelPanelBody } from "./channel-panel-body.tsx";
import { ChannelPanelTabs } from "./channel-panel-tabs.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { SidePanel } from "../../design-system/layout.tsx";
import { hrefOf } from "../../paths/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = { close: "Close channel details", label: "Channel details" } as const;

interface ChannelPanelProps {
  readonly channel: ChannelName;
  readonly layout: Layout;
  readonly me: string;
}

export function ChannelPanel(props: ChannelPanelProps): ReactNode {
  const { channel, layout } = props;
  const { channelPanelTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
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
      <ChannelPanelTabs layout={layout} tab={channelPanelTab} />
      <ChannelPanelBody channel={channel} me={props.me} tab={channelPanelTab} />
    </SidePanel>
  );
}
