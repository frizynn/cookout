import type { ReactNode } from "react";

interface PanelLinkRowParts {
  readonly title: string;
  readonly detail: string;
  readonly href: string;
  readonly children?: ReactNode;
}

export function PanelLinkRow(parts: PanelLinkRowParts): ReactNode {
  return (
    <a
      className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 hover:bg-hover focus-visible:ring-1 focus-visible:outline-none"
      href={parts.href}
    >
      {parts.children}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm text-foreground">{parts.title}</span>
        <span className="truncate text-xs text-muted-foreground">{parts.detail}</span>
      </span>
    </a>
  );
}
