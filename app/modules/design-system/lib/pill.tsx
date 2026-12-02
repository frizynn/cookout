import type { PillParts } from "./parts.ts";
import type { ReactNode } from "react";

const SHAPE = "rounded-[99px] px-[7px] py-[1px] text-center text-[11.5px] leading-[1.4] tabular-nums";

const TONES = {
  loud: `${SHAPE} bg-mention-bar font-semibold text-mention-ink`,
  quiet: `${SHAPE} bg-count text-muted-foreground`,
  unseen: "sr-only",
} as const;

const LOOKS = {
  loud: "count-hot",
  quiet: "count",
  unseen: "count-unseen",
} as const;

export function Pill(parts: PillParts): ReactNode {
  return (
    <span className={TONES[parts.tone]} data-look={LOOKS[parts.tone]}>
      {parts.tone !== "unseen" && <span aria-hidden="true">{String(parts.count)}</span>}{" "}
      <span className="sr-only">{parts.label}</span>
    </span>
  );
}
