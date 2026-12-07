import type { ReactNode } from "react";
import { useId } from "react";

interface AgentTimelineDayParts {
  readonly title: string;
  readonly children: ReactNode;
}

export function AgentTimelineDay(parts: AgentTimelineDayParts): ReactNode {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h3 className="mt-[8px] flex min-h-[28px] items-center text-[12px] font-semibold text-muted-foreground" id={id}>
        {parts.title}
      </h3>
      <ol className="flex flex-col">{parts.children}</ol>
    </section>
  );
}
