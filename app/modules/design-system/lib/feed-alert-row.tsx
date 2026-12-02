import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface FeedAlertRowParts {
  readonly title: string;
  readonly detail: string;
  readonly children?: ReactNode;
}

export function FeedAlertRow(parts: FeedAlertRowParts): ReactNode {
  return (
    <li
      className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] max-md:flex-col max-md:items-stretch"
      data-look="row"
    >
      <TwoLines detail={parts.detail} title={parts.title} wraps />
      <span className="flex shrink-0 items-center gap-[6px] empty:hidden">{parts.children}</span>
    </li>
  );
}
