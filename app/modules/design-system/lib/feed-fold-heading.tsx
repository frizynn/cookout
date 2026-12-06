import { FoldChevron } from "./fold-chevron.tsx";
import { GROUP_LABEL } from "./group-card.ts";
import type { ReactNode } from "react";

interface FeedFoldHeadingParts {
  readonly title: string;
  readonly count: number | null;
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly dismiss?: string;
  readonly onDismiss?: () => void;
}

const DISMISS =
  "rounded-[7px] px-[6px] py-[2px] text-[12px] text-muted-foreground transition-opacity hover:bg-hover hover:text-foreground focus-visible:text-foreground max-md:min-h-11 [@media(hover:hover)]:opacity-0 group-hover/head:opacity-100 focus-visible:opacity-100";

export function FeedFoldHeading(parts: FeedFoldHeadingParts): ReactNode {
  const handleToggle = parts.onToggle;
  const handleDismiss = parts.onDismiss;
  return (
    <h2 className={`group/head mt-8 flex items-center justify-between gap-2 first:mt-0 ${GROUP_LABEL}`}>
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
      {typeof parts.dismiss === "string" && (
        <button className={DISMISS} onClick={handleDismiss} type="button">
          {parts.dismiss}
        </button>
      )}
    </h2>
  );
}
