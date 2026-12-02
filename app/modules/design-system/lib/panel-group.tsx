import { PanelCard } from "./panel-card.tsx";
import type { ReactNode } from "react";
import { useId } from "react";

interface PanelGroupParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelGroup(parts: PanelGroupParts): ReactNode {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1.5">
      <h3 className="px-1 text-[12.5px] font-medium text-muted-foreground" id={id}>
        {parts.label}
      </h3>
      <PanelCard>{parts.children}</PanelCard>
    </section>
  );
}
