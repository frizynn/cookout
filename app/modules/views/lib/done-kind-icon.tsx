import type { DoneKind } from "./done-entries.ts";
import type { ReactNode } from "react";

const PATHS: Readonly<Record<DoneKind, string>> = {
  alert: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z",
  message: "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11",
  nudge: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

interface DoneKindIconProps {
  readonly kind: DoneKind;
}

export function DoneKindIcon(props: DoneKindIconProps): ReactNode {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-hover text-muted-foreground">
      <svg
        aria-hidden="true"
        className="size-[15px]"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        viewBox="0 0 24 24"
      >
        <path d={PATHS[props.kind]} />
      </svg>
    </span>
  );
}
