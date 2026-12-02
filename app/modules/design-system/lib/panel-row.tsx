import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface PanelRowParts {
  readonly title: string;
  readonly detail: string | null;
  readonly wraps?: boolean;
  readonly children?: ReactNode;
}

export function PanelRow(parts: PanelRowParts): ReactNode {
  return (
    <div className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px]" data-look="row">
      <TwoLines detail={parts.detail} title={parts.title} wraps={parts.wraps === true} />
      {parts.children}
    </div>
  );
}
