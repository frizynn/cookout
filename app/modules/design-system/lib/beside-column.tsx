import type { CSSProperties, ReactNode } from "react";
import { PanelEdge } from "./panel-edge.tsx";
import type { PanelEdgeParts } from "./panel-edge-parts.ts";
import { useMemo } from "react";

interface BesideColumnParts {
  readonly label: string;
  readonly edge: PanelEdgeParts;
  readonly children: ReactNode;
}

export function BesideColumn(parts: BesideColumnParts): ReactNode {
  const { width } = parts.edge;
  const style = useMemo(
    (): CSSProperties & Readonly<Record<string, string>> => ({ "--beside-width": `${String(width)}px` }),
    [width],
  );
  return (
    <section
      aria-label={parts.label}
      className="relative flex min-h-0 w-(--beside-width) max-w-[60%] min-w-[320px] shrink-0 flex-col border-l bg-background motion-safe:animate-panel-in max-md:hidden"
      style={style}
    >
      <PanelEdge edge={parts.edge} />
      {parts.children}
    </section>
  );
}
