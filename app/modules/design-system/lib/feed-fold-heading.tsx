import { FoldChevron } from "./fold-chevron.tsx";
import { GROUP_LABEL } from "./group-card.ts";
import type { ReactNode } from "react";

interface FeedFoldHeadingParts {
  readonly title: string;
  readonly count: number | null;
  readonly open: boolean;
  readonly onToggle: () => void;
}

export function FeedFoldHeading(parts: FeedFoldHeadingParts): ReactNode {
  const handleToggle = parts.onToggle;
  return (
    <h2 className={`mt-[14px] flex items-center first:mt-0 ${GROUP_LABEL}`}>
      <button
        aria-expanded={parts.open}
        className="-mx-[4px] flex items-center gap-[8px] rounded-[8px] px-[4px] py-[2px] hover:text-foreground focus-visible:text-foreground max-md:min-h-11"
        onClick={handleToggle}
        type="button"
      >
        <FoldChevron open={parts.open} />
        {parts.title}
        {parts.count !== null && " "}
        {parts.count !== null && (
          <span className="rounded-[99px] bg-count px-[7px] py-[1px] text-[11.5px] text-muted-foreground tabular-nums">
            {String(parts.count)}
          </span>
        )}
      </button>
    </h2>
  );
}
