import { PanelCard, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelFound } from "./use-channel-found.ts";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import type { ReactNode } from "react";

const TEXT = { loose: "No folder", noDescription: "No description" } as const;

interface ChannelSummaryProps {
  readonly panel: ChannelPanelState;
}

function descriptionOf(found: ChannelFound): string {
  const { channel } = found;
  if (channel === null || typeof channel.description !== "string" || channel.description === "") {
    return TEXT.noDescription;
  }
  return channel.description;
}

function folderOf(found: ChannelFound): string {
  return found.folder ?? TEXT.loose;
}

export function ChannelSummary(props: ChannelSummaryProps): ReactNode {
  const { panel } = props;
  return (
    <PanelCard>
      <PanelRow detail={`${folderOf(panel.found)} · ${descriptionOf(panel.found)}`} title={`#${panel.channel}`} />
    </PanelCard>
  );
}
