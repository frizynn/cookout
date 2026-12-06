import type { ReactNode } from "react";

interface SectionActionParts {
  readonly label: string;
  readonly expanded: boolean;
  readonly onClick: () => void;
}

export type { SectionActionParts };

export function SectionAction(parts: SectionActionParts): ReactNode {
  const { onClick } = parts;
  return (
    <button
      aria-expanded={parts.expanded}
      className="ml-auto rounded-[8px] px-[6px] py-[2px] text-foreground hover:bg-hover aria-expanded:bg-hover max-md:min-h-11 max-md:px-[10px]"
      onClick={onClick}
      type="button"
    >
      {`+ ${parts.label}`}
    </button>
  );
}
