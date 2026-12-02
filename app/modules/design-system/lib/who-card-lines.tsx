import type { ReactNode } from "react";
import { WhoCardTags } from "./who-card-tags.tsx";

const NONE = 0;

interface WhoCardLinesParts {
  readonly title: string;
  readonly handle: string | null;
  readonly detail: string;
  readonly tags: readonly string[];
}

export function WhoCardLines(parts: WhoCardLinesParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <h3 className="flex min-w-0 items-center gap-[6px] text-[14px] leading-[1.4] font-semibold">
        <span className="line-clamp-2 break-words">{parts.title}</span>
        {parts.handle !== null && <span className="sr-only">{parts.handle}</span>}
        {parts.tags.map((tag) => (
          <span className="sr-only" key={tag}>
            {tag}
          </span>
        ))}
      </h3>
      <span className="flex min-w-0 items-center gap-[6px] text-[12.5px] leading-[1.4] text-muted-foreground">
        {parts.tags.length > NONE && <WhoCardTags tags={parts.tags} />}
        {parts.handle !== null && (
          <span aria-hidden="true" className="shrink-0">
            {parts.handle}
          </span>
        )}
        <span className="truncate">{parts.detail}</span>
      </span>
    </span>
  );
}
