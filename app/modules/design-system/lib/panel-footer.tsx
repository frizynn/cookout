import type { ReactNode } from "react";

interface PanelFooterParts {
  readonly children: ReactNode;
}

export function PanelFooter(parts: PanelFooterParts): ReactNode {
  return (
    <div className="sticky bottom-0 mx-3 mb-3 flex items-center gap-2 rounded-[14px] border bg-raised p-2 shadow-sm">
      {parts.children}
    </div>
  );
}
