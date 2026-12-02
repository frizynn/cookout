import type { ReactNode } from "react";

interface PanelRowParts {
  readonly title: string;
  readonly detail: string | null;
  readonly children?: ReactNode;
}

export function PanelRow(parts: PanelRowParts): ReactNode {
  return (
    <div className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px]" data-look="row">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] leading-[1.4] text-foreground">{parts.title}</span>
        {parts.detail !== null && <span className="truncate text-[12px] leading-[1.4] text-faint">{parts.detail}</span>}
      </span>
      {parts.children}
    </div>
  );
}
