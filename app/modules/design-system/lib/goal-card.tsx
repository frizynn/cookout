import { GoalCardSummary } from "./goal-card-summary.tsx";
import type { ReactNode } from "react";

interface GoalCardParts {
  readonly label: string;
  readonly text: string;
}

export function GoalCard(parts: GoalCardParts): ReactNode {
  return (
    <details
      className="group/goal mx-auto w-full max-w-[860px] shrink-0 px-[20px] pt-[4px] pb-[8px] max-md:px-[8px]"
      data-goal=""
    >
      <GoalCardSummary label={parts.label} text={parts.text} />
      <p className="max-h-[40dvh] overflow-y-auto overscroll-contain whitespace-pre-wrap rounded-b-[10px] border border-t-0 bg-background px-[12px] pt-[2px] pb-[10px] text-[13px] leading-[1.55] text-foreground/85">
        {parts.text}
      </p>
    </details>
  );
}
