import { dropMark, fadedMark } from "./drop-mark.ts";
import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { MouseEvent } from "react";
import type { NavDrop } from "../../design-system/layout.tsx";
import { useMemo } from "react";

interface ChannelDropOf {
  readonly channel: ChannelName;
  readonly drag: ChannelDrag;
}

function useChannelDrop({ channel, drag }: ChannelDropOf): NavDrop {
  return useMemo(() => {
    const key = `channel:${channel}`;
    return {
      key,
      mark: `${dropMark({ key, kind: "channel", shown: drag.shown })} ${fadedMark({ key, shown: drag.shown })}`,
      onPointerDown: (event: MouseEvent<HTMLElement>): void => {
        drag.press({ channel, kind: "channel" }, event);
      },
    };
  }, [channel, drag]);
}

export { useChannelDrop };
export type { ChannelDrag } from "./use-channel-drag.ts";
