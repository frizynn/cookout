import type { ReactNode } from "react";
import { StatusPill } from "./status-pill.tsx";
import { TwoLines } from "./two-lines.tsx";

interface NavSessionRowParts {
  readonly shown: string;
  readonly detail: string;
  readonly state: string;
  readonly busy: boolean;
}

function toneOf(busy: boolean): "green" | "gray" {
  if (busy) {
    return "green";
  }
  return "gray";
}

export function NavSessionRow(parts: NavSessionRowParts): ReactNode {
  return (
    <li
      aria-label={`${parts.shown}, ${parts.state}`}
      className="flex min-h-[36px] min-w-0 items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] max-md:min-h-12"
      data-look="row"
    >
      <TwoLines detail={parts.detail} title={parts.shown} />
      <StatusPill label={parts.state} tone={toneOf(parts.busy)} />
    </li>
  );
}
