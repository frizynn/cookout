import type { ReactNode } from "react";

interface TwoLinesParts {
  readonly title: string;
  readonly detail: string | null;
}

export function TwoLines(parts: TwoLinesParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[14px] leading-[1.4] text-foreground">{parts.title}</span>
      {parts.detail !== null && <span className="truncate text-[12px] leading-[1.4] text-faint">{parts.detail}</span>}
    </span>
  );
}
