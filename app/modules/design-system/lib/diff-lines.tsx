import type { ReactNode } from "react";
import { useMemo } from "react";

interface DiffLinesParts {
  readonly patch: string;
}

interface Line {
  readonly key: string;
  readonly text: string;
  readonly look: string;
}

const BASE = "min-w-full whitespace-pre px-[10px]";
const FIRST = 0;

const LOOKS: readonly (readonly [string, string | null])[] = [
  ["+++", null],
  ["---", null],
  ["diff ", null],
  ["index ", null],
  ["@@", `${BASE} bg-muted text-muted-foreground`],
  ["+", `${BASE} bg-diff-added`],
  ["-", `${BASE} bg-diff-removed`],
];

function lookOf(text: string): string | null {
  for (const [start, look] of LOOKS) {
    if (text.startsWith(start)) {
      return look;
    }
  }
  return BASE;
}

function linesOf(patch: string): readonly Line[] {
  const lines: Line[] = [];
  for (const [index, text] of patch.split("\n").entries()) {
    const look = lookOf(text);
    if (look !== null && !(text === "" && index > FIRST)) {
      lines.push({ key: String(index), look, text });
    }
  }
  return lines;
}

export function DiffLines(parts: DiffLinesParts): ReactNode {
  const lines = useMemo(() => linesOf(parts.patch), [parts.patch]);
  return (
    <pre className="m-0 overflow-x-auto bg-surface py-[4px] font-mono text-[12px] leading-[20px]">
      {lines.map((line) => (
        <div className={line.look} key={line.key}>
          {line.text}
        </div>
      ))}
    </pre>
  );
}
