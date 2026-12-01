import { dropMark, fadedMark } from "./drop-mark.ts";
import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelName } from "../../channels/index.ts";
import { DragHandle } from "./drag-handle.tsx";
import type { ReactNode } from "react";
import { useMemo } from "react";

interface OrganizedChannelRowProps {
  readonly channel: ChannelName;
  readonly drag: ChannelDrag;
}

const TEXT = { move: (channel: string) => `Move #${channel}` } as const;

export function OrganizedChannelRow(props: OrganizedChannelRowProps): ReactNode {
  const { channel, drag } = props;
  const key = `channel:${channel}`;
  const dragged = useMemo(() => ({ channel, kind: "channel" as const }), [channel]);
  return (
    <li
      className={`mx-2 flex items-center gap-1 rounded-md pr-2 text-[13.5px] text-muted-foreground max-md:text-[15px] ${dropMark({ key, kind: "channel", shown: drag.shown })} ${fadedMark({ key, shown: drag.shown })}`}
      data-drop={key}
    >
      <DragHandle dragged={dragged} label={TEXT.move(channel)} start={drag.start} />
      <span className="truncate">{`#${channel}`}</span>
    </li>
  );
}
