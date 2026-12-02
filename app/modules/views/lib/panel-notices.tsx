import { PanelGroup, PanelItem } from "../../design-system/layout.tsx";
import { useBoardStore, useSubscriptions } from "./use-board.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { SwitchField } from "../../design-system/controls.tsx";
import { useCallback } from "react";

const TEXT = {
  hint: "Every new top-level message here goes to your Inbox",
  label: "Notices for you",
  subscribed: "Subscribed",
} as const;

interface PanelNoticesProps {
  readonly channel: ChannelName;
}

export function PanelNotices(props: PanelNoticesProps): ReactNode {
  const { channel } = props;
  const { calls } = useBoardStore();
  const state = useSubscriptions();
  const subscribed = state.status === "loaded" && state.channels.includes(channel);
  const handleTurn = useCallback(
    (_value: string, on: boolean) => {
      calls.setSubscribed(channel, on, "channel-header");
    },
    [calls, channel],
  );
  return (
    <PanelGroup label={TEXT.label}>
      <PanelItem>
        <SwitchField hint={TEXT.hint} label={TEXT.subscribed} on={subscribed} onTurn={handleTurn} value={channel} />
      </PanelItem>
    </PanelGroup>
  );
}
