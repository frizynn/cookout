import type { MouseEvent } from "react";

interface NavDrop {
  readonly key: string;
  readonly mark: string;
  readonly onPointerDown: (event: MouseEvent<HTMLElement>) => void;
}

export type { NavDrop };
