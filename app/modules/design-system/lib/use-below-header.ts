import { useCallback, useState } from "react";

const GAP = 4;
const NONE = 0;

interface BelowHeader {
  readonly offset: number;
  readonly measure: (button: unknown) => void;
}

function offsetBelow(button: unknown): number {
  if (!(button instanceof HTMLElement)) {
    return NONE;
  }
  const header = button.closest("header");
  if (header === null) {
    return NONE;
  }
  return header.getBoundingClientRect().bottom - button.getBoundingClientRect().bottom + GAP;
}

export function useBelowHeader(): BelowHeader {
  const [offset, setOffset] = useState(NONE);
  const measure = useCallback((button: unknown) => {
    setOffset(offsetBelow(button));
  }, []);
  return { measure, offset };
}
