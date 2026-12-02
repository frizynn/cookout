import type { ReactNode } from "react";

interface PanelFooterParts {
  readonly children: ReactNode;
}

export function PanelFooter(parts: PanelFooterParts): ReactNode {
  return (
    <div
      className="sticky bottom-0 mx-[12px] mb-[12px] flex items-center gap-[6px] rounded-[14px] border bg-raised p-[8px]"
      data-look="foot"
    >
      {parts.children}
    </div>
  );
}
