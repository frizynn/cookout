import { GROUP_LABEL } from "./group-card.ts";
import type { ReactNode } from "react";

interface FeedHeadingParts {
  readonly title: string;
  readonly count: number | null;
}

export function FeedHeading(parts: FeedHeadingParts): ReactNode {
  return (
    <h2 className={`mt-[14px] flex items-center gap-[8px] first:mt-0 ${GROUP_LABEL}`}>
      {parts.title}
      {parts.count !== null && " "}
      {parts.count !== null && (
        <span className="rounded-[99px] bg-count px-[7px] py-[1px] text-[11.5px] text-muted-foreground tabular-nums">
          {String(parts.count)}
        </span>
      )}
      {parts.count === null && <span aria-hidden="true" className="h-px flex-1 bg-border" />}
    </h2>
  );
}
