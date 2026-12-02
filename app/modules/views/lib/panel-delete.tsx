import { PanelGroup, PanelRow } from "../../design-system/layout.tsx";
import { Button } from "../../design-system/controls.tsx";
import { CHANNEL_DELETE_TEXT } from "./channel-delete-words.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { useBoardStore } from "./use-board.ts";
import { useCallback } from "react";

const LABEL = "Delete";

interface PanelDeleteProps {
  readonly channel: ChannelName;
}

export function PanelDelete(props: PanelDeleteProps): ReactNode {
  const { channel } = props;
  const { askDeleteChannel } = useBoardStore().calls;
  const handleDelete = useCallback(() => {
    askDeleteChannel(channel);
  }, [askDeleteChannel, channel]);
  return (
    <PanelGroup label={LABEL}>
      <PanelRow detail={CHANNEL_DELETE_TEXT.rowHint} title={CHANNEL_DELETE_TEXT.row} wraps>
        <Button onClick={handleDelete} tone="outlined-destructive">
          {CHANNEL_DELETE_TEXT.row}
        </Button>
      </PanelRow>
    </PanelGroup>
  );
}
