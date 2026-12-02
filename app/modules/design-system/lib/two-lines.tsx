import type { ReactNode } from "react";

interface TwoLinesParts {
  readonly title: string;
  readonly detail: string | null;
  readonly wraps?: boolean;
}

function detailLook(wraps: boolean): string {
  if (wraps) {
    return "text-[12px] leading-[1.4] text-faint";
  }
  return "truncate text-[12px] leading-[1.4] text-faint";
}

export function TwoLines(parts: TwoLinesParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[14px] leading-[1.4] text-foreground">{parts.title}</span>
      {parts.detail !== null && <span className={detailLook(parts.wraps === true)}>{parts.detail}</span>}
    </span>
  );
}
