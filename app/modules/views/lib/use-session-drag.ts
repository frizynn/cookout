import type { DropSpot, Spot } from "./channel-drop.ts";
import type { SessionDragged, SessionSorted, SortedGroup } from "./session-sort.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { droppedSessions } from "./session-sort.ts";
import { scrollerOf } from "./drag-scroll.ts";
import { spotAt } from "./channel-drop.ts";

interface SessionDragShown {
  readonly dragged: SessionDragged | null;
  readonly over: DropSpot | null;
}

interface SessionDragNeeds {
  readonly groups: readonly SortedGroup[];
  readonly sort: (sorted: SessionSorted) => void;
}

interface SessionDrag {
  readonly shown: SessionDragShown;
  readonly press: (dragged: SessionDragged, event: MouseEvent<HTMLElement>) => void;
}

const PRIMARY = 0;
const MOVE_BEFORE_DRAG = 4;
const NONE_PRESSED = 0;
const IDLE: SessionDragShown = { dragged: null, over: null };

interface Pressed extends Spot {
  readonly buttons: number;
}

function movedFar(from: Spot, to: Spot): boolean {
  return Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY) >= MOVE_BEFORE_DRAG;
}

interface Following {
  readonly from: Spot;
  readonly which: SessionDragged;
  readonly needs: () => SessionDragNeeds;
  readonly show: (shown: SessionDragShown) => void;
  readonly scroller: ReturnType<typeof scrollerOf>;
}

function follow({ from, needs, scroller, show, which }: Following): void {
  const drag = new AbortController();
  const { signal } = drag;
  let started = false;
  let spot: DropSpot | null = null;
  globalThis.document.addEventListener(
    "pointermove",
    (move: Pressed) => {
      if (move.buttons === NONE_PRESSED) {
        drag.abort();
        show(IDLE);
        return;
      }
      started ||= movedFar(from, move);
      if (started) {
        scroller(move);
        spot = spotAt(move);
        show({ dragged: which, over: spot });
      }
    },
    { signal },
  );
  globalThis.document.addEventListener(
    "pointerup",
    () => {
      drag.abort();
      show(IDLE);
      if (!started) {
        return;
      }
      const sorted = droppedSessions({ dragged: which, groups: needs().groups, spot });
      if (sorted !== null) {
        needs().sort(sorted);
      }
    },
    { signal },
  );
}

function useSessionDrag(needs: SessionDragNeeds): SessionDrag {
  const [shown, setShown] = useState<SessionDragShown>(IDLE);
  const latest = useRef(needs);
  useEffect(() => {
    latest.current = needs;
  }, [needs]);
  const press = useCallback((which: SessionDragged, event: MouseEvent<HTMLElement>) => {
    if (event.button !== PRIMARY) {
      return;
    }
    follow({ from: event, needs: () => latest.current, scroller: scrollerOf(event), show: setShown, which });
  }, []);
  return { press, shown };
}

export { type SessionDrag, type SessionDragShown, useSessionDrag };
