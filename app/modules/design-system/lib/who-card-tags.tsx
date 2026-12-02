import type { ReactNode } from "react";
import { Tag } from "./tag.tsx";

interface WhoCardTagsParts {
  readonly tags: readonly string[];
}

export function WhoCardTags(parts: WhoCardTagsParts): ReactNode {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-[6px]">
      {parts.tags.map((tag) => (
        <Tag key={tag} label={tag} />
      ))}
    </span>
  );
}
