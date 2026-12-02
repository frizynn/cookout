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
  readonly press: (dragged: Dragged, event: MouseEvent<HTMLElement>) => void;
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
const MOVE_BEFORE_DRAG = 4;
const FINGER = "touch";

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

interface Waiting {
  readonly from: Spot;
  readonly begin: () => void;
}

function movedFar(from: Spot, to: Spot): boolean {
  return Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY) >= MOVE_BEFORE_DRAG;
}

function waitForMove({ begin, from }: Waiting): Drag {
  const wait = new AbortController();
  const { signal } = wait;
  globalThis.document.addEventListener(
    "pointermove",
    (move: Spot) => {
      if (movedFar(from, move)) {
        wait.abort();
        begin();
      }
    },
    { signal },
  );
  function cancel(): void {
    wait.abort();
  }
  globalThis.document.addEventListener("pointerup", cancel, { signal });
  globalThis.document.addEventListener("pointercancel", cancel, { signal });
  return wait;
}

function byFinger(event: MouseEvent<HTMLElement>): boolean {
  const { nativeEvent } = event;
  return "pointerType" in nativeEvent && nativeEvent.pointerType === FINGER;
}

interface Pressing {
  readonly which: Dragged;
  readonly event: MouseEvent<HTMLElement>;
  readonly replace: (drag: Drag) => void;
  readonly followed: (which: Dragged, scroller: ScrollNear) => Drag;
}

function pressed({ event, followed, replace, which }: Pressing): void {
  if (event.button !== PRIMARY || byFinger(event)) {
    return;
  }
  event.preventDefault();
  const scroller = scrollerOf(event);
  replace(
    waitForMove({
      begin: () => {
        replace(followed(which, scroller));
      },
      from: event,
    }),
  );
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
  const followed = useCallback(
    (which: Dragged, scroller: ScrollNear): Drag =>
      follow({
        needs: () => latest.current,
        scroller,
        show: (dragged, over) => {
          setShown({ dragged, over });
        },
        which,
      }),
    [],
  );
  const replace = useCallback((drag: Drag) => {
    stopDrag(stop.current);
    stop.current = drag;
  }, []);
  const start = useCallback(
    (which: Dragged, event: MouseEvent<HTMLElement>) => {
      if (event.button === PRIMARY) {
        event.preventDefault();
        replace(followed(which, scrollerOf(event)));
      }
    },
    [followed, replace],
  );
  const press = useCallback(
    (which: Dragged, event: MouseEvent<HTMLElement>) => {
      pressed({ event, followed, replace, which });
    },
    [followed, replace],
  );
  return { press, shown, start };
}

export { type ChannelDrag, useChannelDrag };
export type { Dragged } from "./channel-drop.ts";
