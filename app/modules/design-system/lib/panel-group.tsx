import { GROUP_LABEL } from "./group-card.ts";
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
    <section aria-labelledby={id} className="flex flex-col">
      <h3 className={GROUP_LABEL} id={id}>
        {parts.label}
      </h3>
      <PanelCard>{parts.children}</PanelCard>
    </section>
  );
}
