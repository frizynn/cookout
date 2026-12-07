import type { CodeLine as Line } from "./code-tokens.ts";
import type { ReactNode } from "react";

const TONES = {
  comment: "text-faint italic",
  keyword: "text-link",
  number: "text-feeder",
  plain: "",
  string: "text-online",
} as const;

interface CodeLineParts {
  readonly line: Line;
}

export function CodeLine(parts: CodeLineParts): ReactNode {
  const { line } = parts;
  return (
    <div className="flex min-w-max">
      <span className="sticky left-0 w-[44px] shrink-0 bg-surface pr-[10px] text-right text-faint select-none">
        {line.number}
      </span>
      <span className="pr-[12px] whitespace-pre">
        {line.tokens.map((token) => (
          <span className={TONES[token.tone]} key={token.at}>
            {token.text}
          </span>
        ))}
      </span>
    </div>
  );
}
