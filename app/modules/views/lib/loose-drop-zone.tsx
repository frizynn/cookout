import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ReactNode } from "react";
import { intoMark } from "./drop-mark.ts";

const TEXT = { loose: "No folder" } as const;
const KEY = "loose";

interface LooseDropZoneProps {
  readonly drag: ChannelDrag;
}

export function LooseDropZone(props: LooseDropZoneProps): ReactNode {
  return (
    <li
      className={`mx-2 rounded-md px-2 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase ${intoMark({ key: KEY, shown: props.drag.shown })}`}
      data-drop={KEY}
    >
      {TEXT.loose}
    </li>
  );
}
