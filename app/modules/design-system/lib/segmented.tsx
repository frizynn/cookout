import type { ReactNode } from "react";

interface SegmentedParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function Segmented(parts: SegmentedParts): ReactNode {
  return (
    <fieldset aria-label={parts.label} className="flex min-w-0 gap-[2px] rounded-[10px] border bg-raised p-[3px]">
      {parts.children}
    </fieldset>
  );
}
