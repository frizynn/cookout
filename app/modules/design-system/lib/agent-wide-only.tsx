import type { ReactNode } from "react";

interface AgentWideOnlyParts {
  readonly children: ReactNode;
}

export function AgentWideOnly(parts: AgentWideOnlyParts): ReactNode {
  return (
    <div className="flex items-center gap-[2px] max-md:hidden">
      {parts.children}
      <span aria-hidden="true" className="mx-[4px] h-[20px] w-px bg-border" />
    </div>
  );
}
