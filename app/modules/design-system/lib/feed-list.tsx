import type { ListParts } from "./parts.ts";
import type { ReactNode } from "react";

export function FeedList(parts: ListParts): ReactNode {
  return (
    <ul aria-label={parts.label} className="flex flex-col rounded-[14px] border bg-raised p-[4px]" data-look="card">
      {parts.children}
    </ul>
  );
}
