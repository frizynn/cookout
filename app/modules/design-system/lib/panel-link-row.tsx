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
      className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] hover:bg-hover focus-visible:ring-1 focus-visible:outline-none"
      data-look="row"
      href={parts.href}
    >
      {parts.children}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] leading-[1.4] text-foreground">{parts.title}</span>
        <span className="truncate text-[12px] leading-[1.4] text-faint">{parts.detail}</span>
      </span>
    </a>
  );
}
