import type { DragShown, Dragged, DropSpot, Spot } from "./channel-drop.ts";
import { dropped, spotAt } from "./channel-drop.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChannelLayout } from "../../channels/index.ts";
import type { ChannelSection } from "./channel-sections.ts";
import type { MouseEvent } from "react";
import type { ScrollNear } from "./drag-scroll.ts";
import { scrollerOf } from "./drag-scroll.ts";

interface ChannelDrag {
  readonly shown: DragShown;
  readonly start: (dragged: Dragged, event: MouseEvent<HTMLElement>) => void;
}

interface DragNeeds {
  readonly layout: ChannelLayout;
  readonly sections: readonly ChannelSection[];
  readonly change: (layout: ChannelLayout) => void;
}

interface Following {
  readonly scroller: ScrollNear;
  readonly which: Dragged;
  readonly needs: () => DragNeeds;
  readonly show: (dragged: Dragged | null, over: DropSpot | null) => void;
}

const PRIMARY = 0;
const NONE_PRESSED = 0;

interface Pressed extends Spot {
  readonly buttons: number;
}

interface Drag {
  readonly abort: () => void;
}

function stopDrag(drag: Drag | null): void {
  if (drag !== null) {
    drag.abort();
  }
}

function follow({ needs, scroller, show, which }: Following): Drag {
  const drag = new AbortController();
  const { signal } = drag;
  let spot: DropSpot | null = null;
  function cancel(): void {
    drag.abort();
    show(null, null);
  }
  show(which, null);
  globalThis.document.addEventListener(
    "pointermove",
    (move: Pressed) => {
      if (move.buttons === NONE_PRESSED) {
        cancel();
        return;
      }
      scroller(move);
      spot = spotAt(move);
      show(which, spot);
    },
    { signal },
  );
  globalThis.document.addEventListener(
    "pointerup",
    () => {
      drag.abort();
      show(null, null);
      const moved = dropped({ ...needs(), dragged: which, spot });
      if (moved !== null) {
        needs().change(moved);
      }
    },
    { signal },
  );
  globalThis.document.addEventListener("pointercancel", cancel, { signal });
  return drag;
}

function useChannelDrag(needs: DragNeeds): ChannelDrag {
  const [shown, setShown] = useState<DragShown>({ dragged: null, over: null });
  const latest = useRef(needs);
  const stop = useRef<Drag | null>(null);
  useEffect(() => {
    latest.current = needs;
  }, [needs]);
  useEffect(
    () => (): void => {
      stopDrag(stop.current);
    },
    [],
  );
  const start = useCallback((which: Dragged, event: MouseEvent<HTMLElement>) => {
    if (event.button !== PRIMARY) {
      return;
    }
    event.preventDefault();
    stopDrag(stop.current);
    stop.current = follow({
      needs: () => latest.current,
      scroller: scrollerOf(event),
      show: (dragged, over) => {
        setShown({ dragged, over });
      },
      which,
    });
  }, []);
  return { shown, start };
}

export { type ChannelDrag, useChannelDrag };
export type { Dragged } from "./channel-drop.ts";
