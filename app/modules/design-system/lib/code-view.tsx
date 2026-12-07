import { CodeLine } from "./code-line.tsx";
import type { ReactNode } from "react";
import { codeTokens } from "./code-tokens.ts";
import { useMemo } from "react";

interface CodeViewParts {
  readonly label: string;
  readonly text: string;
}

export function CodeView(parts: CodeViewParts): ReactNode {
  const lines = useMemo(() => codeTokens(parts.text), [parts.text]);
  return (
    <pre
      aria-label={parts.label}
      className="m-0 min-h-0 flex-1 overflow-auto bg-surface py-[6px] font-mono text-[12px] leading-[20px]"
    >
      {lines.map((line) => (
        <CodeLine key={line.number} line={line} />
      ))}
    </pre>
  );
}
