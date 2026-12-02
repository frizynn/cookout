import { GROUP_LABEL } from "./group-card.ts";
import type { ListParts } from "./parts.ts";
import type { ReactNode } from "react";

interface FeedListParts extends ListParts {
  readonly titled?: boolean;
}

export function FeedList(parts: FeedListParts): ReactNode {
  return (
    <>
      {parts.titled === true && <h3 className={`mt-[14px] ${GROUP_LABEL}`}>{parts.label}</h3>}
      <ul aria-label={parts.label} className="flex flex-col rounded-[14px] border bg-raised p-[4px]" data-look="card">
        {parts.children}
      </ul>
    </>
  );
}
