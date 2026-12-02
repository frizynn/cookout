import type { ReactNode } from "react";

interface PanelRowParts {
  readonly title: string;
  readonly detail: string | null;
  readonly children?: ReactNode;
}

export function PanelRow(parts: PanelRowParts): ReactNode {
  return (
    <div className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-1.5">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm text-foreground">{parts.title}</span>
        {parts.detail !== null && <span className="truncate text-xs text-muted-foreground">{parts.detail}</span>}
      </span>
      {parts.children}
    </div>
  );
}
