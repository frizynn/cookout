import type { ReactNode } from "react";
import { useMermaid } from "./use-mermaid.ts";

const TEXT = { diagram: "Mermaid diagram" } as const;

interface MermaidDiagramProps {
  readonly text: string;
}

export function MermaidDiagram(props: MermaidDiagramProps): ReactNode {
  const drawing = useMermaid(props.text);
  if (drawing.state !== "drawn") {
    return (
      <code data-mermaid={drawing.state} data-wrap="">
        {props.text}
      </code>
    );
  }
  return (
    <span className="block" data-mermaid="drawn">
      <img alt={TEXT.diagram} className="h-auto max-w-full" src={drawing.src} />
    </span>
  );
}
