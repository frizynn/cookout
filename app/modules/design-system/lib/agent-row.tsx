import type { ReactNode } from "react";

interface AgentRowParts {
  readonly title: string;
  readonly detail: string;
  readonly muted: boolean;
  readonly tip: string;
  readonly children?: ReactNode;
}

const TITLE = "min-w-0 flex-1 truncate max-md:col-start-1 max-md:row-start-1";

function titleLook(muted: boolean): string {
  if (muted) {
    return `${TITLE} text-muted-foreground`;
  }
  return TITLE;
}

export function AgentRow(parts: AgentRowParts): ReactNode {
  return (
    <div
      className="group flex min-h-[30px] items-center gap-[8px] rounded-[6px] text-[13px] max-md:grid max-md:min-h-[52px] max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-[12px] max-md:gap-y-[2px] max-md:py-[6px]"
      title={parts.tip}
    >
      <span className={titleLook(parts.muted)}>{parts.title}</span>
      <span className="flex shrink-0 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 max-md:gap-[6px] max-md:opacity-100">
        {parts.children}
      </span>
      <span className="max-w-[60%] shrink-0 truncate text-[12.5px] text-muted-foreground max-md:col-start-1 max-md:row-start-2 max-md:max-w-none">
        {parts.detail}
      </span>
    </div>
  );
}
