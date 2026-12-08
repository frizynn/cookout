import type { ReactNode } from "react";

interface AgentPanelBodyParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function AgentPanelBody(parts: AgentPanelBodyParts): ReactNode {
  return (
    <section
      aria-label={parts.label}
      className="flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto overscroll-contain px-[16px] pt-[8px] pb-[16px] max-md:pt-[12px] max-md:pb-[calc(env(safe-area-inset-bottom)+24px)]"
    >
      {parts.children}
    </section>
  );
}
