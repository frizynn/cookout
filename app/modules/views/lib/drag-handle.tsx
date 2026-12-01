import type { ChannelDrag, Dragged } from "./use-channel-drag.ts";
import type { MouseEvent, ReactNode } from "react";
import { GripIcon } from "./grip-icon.tsx";
import { useCallback } from "react";

interface DragHandleProps {
  readonly label: string;
  readonly dragged: Dragged;
  readonly start: ChannelDrag["start"];
}

export function DragHandle(props: DragHandleProps): ReactNode {
  const { dragged, start } = props;
  const handlePointerDown = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      start(dragged, event);
    },
    [dragged, start],
  );
  return (
    <button
      aria-label={props.label}
      className="flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground active:cursor-grabbing max-md:h-11 max-md:w-10"
      onPointerDown={handlePointerDown}
      title={props.label}
      type="button"
    >
      <GripIcon />
    </button>
  );
}
