import type { ReactNode } from "react";

interface PanelBarParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelBar(parts: PanelBarParts): ReactNode {
  return (
    <div
      aria-label={parts.label}
      className="flex min-h-[48px] shrink-0 items-center gap-[4px] overflow-x-auto border-b px-[10px] max-md:min-h-[52px] max-md:pr-[8px] max-md:pl-[20px]"
      role="toolbar"
    >
      {parts.children}
    </div>
  );
}
