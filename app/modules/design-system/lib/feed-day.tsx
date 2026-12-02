import type { ReactNode } from "react";

interface FeedDayParts {
  readonly label: string;
}

export function FeedDay(parts: FeedDayParts): ReactNode {
  return (
    <li
      className="mt-[4px] border-t border-edge px-[8px] pt-[10px] pb-[4px] first:mt-0 first:border-t-0 first:pt-[6px]"
      role="none"
    >
      <h3 className="text-[12.5px] leading-[1.4] font-normal text-muted-foreground">{parts.label}</h3>
    </li>
  );
}
