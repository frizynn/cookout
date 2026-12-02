import { PanelGroup, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import type { ReactNode } from "react";

const TEXT = {
  description: "Description",
  folder: "Folder",
  label: "General",
  loose: "No folder",
  name: "Name",
  none: "None",
} as const;

interface PanelGeneralProps {
  readonly panel: ChannelPanelState;
}

function descriptionOf(panel: ChannelPanelState): string {
  const { channel } = panel.found;
  if (channel === null || typeof channel.description !== "string" || channel.description === "") {
    return TEXT.none;
  }
  return channel.description;
}

export function PanelGeneral(props: PanelGeneralProps): ReactNode {
  const { panel } = props;
  return (
    <PanelGroup label={TEXT.label}>
      <PanelRow detail={`#${panel.channel}`} title={TEXT.name} />
      <PanelRow detail={descriptionOf(panel)} title={TEXT.description} />
      <PanelRow detail={panel.found.folder ?? TEXT.loose} title={TEXT.folder} />
    </PanelGroup>
  );
}
