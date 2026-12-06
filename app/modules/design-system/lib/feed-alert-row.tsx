import type { ReactNode } from "react";
import { RowActions } from "./row-actions.tsx";
import { TwoLines } from "./two-lines.tsx";

interface FeedAlertRowParts {
  readonly title: string;
  readonly detail: string;
  readonly inner?: boolean;
  readonly children?: ReactNode;
}

const ROW =
  "group/row relative flex min-h-[40px] items-center gap-[10px] rounded-[10px] px-[8px] py-[6px] transition-colors hover:bg-hover";

function rowClass(inner: boolean): string {
  if (inner) {
    return `${ROW} ml-[22px] border-l pl-[12px] rounded-l-none`;
  }
  return ROW;
}

export function FeedAlertRow(parts: FeedAlertRowParts): ReactNode {
  return (
    <li className={rowClass(parts.inner === true)} data-look="row">
      <TwoLines detail={parts.detail} title={parts.title} />
      <RowActions>{parts.children}</RowActions>
    </li>
  );
}
