import type { ReactNode } from "react";

interface PaneTabStripParts {
  readonly children: ReactNode;
}

export function PaneTabStrip(parts: PaneTabStripParts): ReactNode {
  return (
    <div className="flex shrink-0 overflow-x-auto border-b px-[18px] py-[8px] [scrollbar-width:none] max-md:px-[10px]">
      {parts.children}
    </div>
  );
}
