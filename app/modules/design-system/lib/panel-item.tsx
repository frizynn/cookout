import type { ReactNode } from "react";

interface PanelItemParts {
  readonly children: ReactNode;
}

export function PanelItem(parts: PanelItemParts): ReactNode {
  return (
    <div
      className="flex min-h-[36px] flex-col justify-center gap-[8px] rounded-[10px] px-[8px] py-[7px]"
      data-look="row"
    >
      {parts.children}
    </div>
  );
}
