import type { Layout } from "../../layout/index.ts";
import { PanelToggle } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = { details: "Channel details" } as const;

interface ChannelPanelToggleProps {
  readonly layout: Layout;
}

export function ChannelPanelToggle(props: ChannelPanelToggleProps): ReactNode {
  const { layout } = props;
  const { channelPanel } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const handleToggle = layout.toggleChannelPanel;
  return <PanelToggle details label={TEXT.details} onClick={handleToggle} pressed={channelPanel} />;
}
