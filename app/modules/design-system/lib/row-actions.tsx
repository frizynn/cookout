import type { ReactNode } from "react";

interface RowActionsParts {
  readonly children: ReactNode;
}

const LOOK = [
  "relative z-10 flex shrink-0 items-center gap-[2px] empty:hidden",
  "[&_button]:h-7 [&_button]:min-w-7 [&_button]:rounded-[7px] [&_button]:border-0",
  "md:absolute md:top-1/2 md:right-[8px] md:-translate-y-1/2 md:rounded-[10px] md:border md:bg-raised md:p-[2px] md:shadow-sm",
  "md:transition-opacity md:duration-150 md:[@media(hover:hover)]:opacity-0",
  "md:group-hover/row:opacity-100 md:group-focus-within/row:opacity-100",
].join(" ");

export function RowActions(parts: RowActionsParts): ReactNode {
  return <span className={LOOK}>{parts.children}</span>;
}
