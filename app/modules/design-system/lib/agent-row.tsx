import type { ReactNode } from "react";

interface AgentRowParts {
  readonly title: string;
  readonly detail: string;
  readonly muted: boolean;
  readonly tip: string;
  readonly children?: ReactNode;
}

function titleLook(muted: boolean): string {
  if (muted) {
    return "min-w-0 flex-1 truncate text-muted-foreground";
  }
  return "min-w-0 flex-1 truncate";
}

export function AgentRow(parts: AgentRowParts): ReactNode {
  return (
    <div
      className="group flex min-h-[30px] items-center gap-[8px] rounded-[6px] text-[13px] max-md:min-h-[44px]"
      title={parts.tip}
    >
      <span className={titleLook(parts.muted)}>{parts.title}</span>
      <span className="flex shrink-0 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">
        {parts.children}
      </span>
      <span className="max-w-[60%] shrink-0 truncate text-[12.5px] text-muted-foreground">{parts.detail}</span>
    </div>
  );
}
