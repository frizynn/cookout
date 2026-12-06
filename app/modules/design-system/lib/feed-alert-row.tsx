import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface FeedAlertRowParts {
  readonly title: string;
  readonly detail: string;
  readonly inner?: boolean;
  readonly children?: ReactNode;
}

const ROW =
  "flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] max-md:flex-wrap max-md:items-start";

function rowClass(inner: boolean): string {
  if (inner) {
    return `${ROW} ml-[22px] border-l pl-[12px] rounded-l-none`;
  }
  return ROW;
}

export function FeedAlertRow(parts: FeedAlertRowParts): ReactNode {
  return (
    <li className={rowClass(parts.inner === true)} data-look="row">
      <TwoLines detail={parts.detail} title={parts.title} wraps />
      <span className="flex shrink-0 items-center gap-[6px] empty:hidden">{parts.children}</span>
    </li>
  );
}
