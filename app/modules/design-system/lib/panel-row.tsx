import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface PanelRowParts {
  readonly title: string;
  readonly detail: string | null;
  readonly wraps?: boolean;
  readonly group?: string;
  readonly children?: ReactNode;
}

function roleOf(group: string | undefined): "group" | undefined {
  if (typeof group === "string") {
    return "group";
  }
  return group;
}

export function PanelRow(parts: PanelRowParts): ReactNode {
  return (
    <div
      aria-label={parts.group}
      className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] [&>button]:shrink-0 [&>button]:self-center"
      data-look="row"
      role={roleOf(parts.group)}
    >
      <TwoLines detail={parts.detail} title={parts.title} wraps={parts.wraps === true} />
      {parts.children}
    </div>
  );
}
