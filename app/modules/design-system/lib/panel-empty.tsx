import type { ReactNode } from "react";

interface PanelEmptyParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelEmpty(parts: PanelEmptyParts): ReactNode {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-[16px]">
      <ul aria-label={parts.label} className="flex w-full max-w-[280px] flex-col gap-[2px]">
        {parts.children}
      </ul>
    </div>
  );
}
