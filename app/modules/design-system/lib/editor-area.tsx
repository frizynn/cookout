import type { ReactNode } from "react";

interface EditorAreaParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
}

export function EditorArea(parts: EditorAreaParts): ReactNode {
  return (
    <textarea
      aria-label={parts.label}
      className="min-h-[260px] w-full flex-1 resize-y rounded-[10px] border bg-surface px-[12px] py-[10px] font-mono text-[12.5px] leading-[1.6] text-foreground focus-visible:ring-2 focus-visible:ring-link focus-visible:outline-none max-md:min-h-[300px] max-md:text-[15px]"
      defaultValue={parts.value}
      name={parts.name}
      spellCheck={false}
    />
  );
}
