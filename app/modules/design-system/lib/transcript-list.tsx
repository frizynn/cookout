import type { ReactNode } from "react";

interface TranscriptListParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function TranscriptList(parts: TranscriptListParts): ReactNode {
  return (
    <ol aria-label={parts.label} className="mx-auto flex w-full max-w-[860px] min-w-0 flex-col gap-[6px] py-[12px]">
      {parts.children}
    </ol>
  );
}
