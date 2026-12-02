import type { ReactNode } from "react";

interface TwoLinesParts {
  readonly title: string;
  readonly detail: string | null;
}

export function TwoLines(parts: TwoLinesParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[13.5px] text-foreground">{parts.title}</span>
      {parts.detail !== null && <span className="truncate text-xs text-muted-foreground">{parts.detail}</span>}
    </span>
  );
}
