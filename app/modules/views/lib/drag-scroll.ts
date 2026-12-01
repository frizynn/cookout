import type { MouseEvent } from "react";
import type { Spot } from "./channel-drop.ts";

const EDGE = 48;
const STEP = 12;
const NONE = 0;

interface Edges {
  readonly top: number;
  readonly bottom: number;
}

type ScrollNear = (spot: Spot) => void;

interface Sizes {
  readonly scrollHeight: number;
  readonly clientHeight: number;
  readonly overflowY: string;
}

function scrolls({ clientHeight, overflowY, scrollHeight }: Sizes): boolean {
  return scrollHeight > clientHeight && (overflowY === "auto" || overflowY === "scroll");
}

function stepFor({ bottom, top }: Edges, { clientY }: Spot): number {
  if (clientY < top + EDGE) {
    return -STEP;
  }
  if (clientY > bottom - EDGE) {
    return STEP;
  }
  return NONE;
}

function scrollerOf(event: MouseEvent<HTMLElement>): ScrollNear {
  let at = event.currentTarget.parentElement;
  while (
    at !== null &&
    !scrolls({
      clientHeight: at.clientHeight,
      overflowY: globalThis.getComputedStyle(at).overflowY,
      scrollHeight: at.scrollHeight,
    })
  ) {
    at = at.parentElement;
  }
  const found = at;
  return (spot) => {
    if (found === null) {
      return;
    }
    const step = stepFor(found.getBoundingClientRect(), spot);
    if (step !== NONE) {
      found.scrollBy({ top: step });
    }
  };
}

export { type ScrollNear, scrollerOf };
