import type { ReactNode } from "react";

interface RowTextParts {
  readonly title: string;
  readonly detail: string;
  readonly mono?: boolean;
  readonly children?: ReactNode;
}

function titleLook(mono: boolean): string {
  if (mono) {
    return "min-w-0 truncate font-mono text-[13px] leading-[1.4] text-foreground";
  }
  return "min-w-0 truncate text-[13.5px] leading-[1.4] font-medium text-foreground";
}

export function RowText(parts: RowTextParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
      <span className={titleLook(parts.mono === true)} title={parts.title}>
        {parts.title}
      </span>
      <span className="flex min-w-0 items-center gap-[6px] text-[12px] leading-[1.4] text-faint tabular-nums empty:hidden">
        {parts.children}
        {parts.detail !== "" && (
          <span className="min-w-0 truncate" title={parts.detail}>
            {parts.detail}
          </span>
        )}
      </span>
    </span>
  );
}
