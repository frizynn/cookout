import type { ReactNode } from "react";

interface PanelStackParts {
  readonly children: ReactNode;
}

export function PanelStack(parts: PanelStackParts): ReactNode {
  return <div className="flex flex-1 flex-col gap-[14px] px-[12px] pt-[12px] pb-[12px]">{parts.children}</div>;
}
