import type { ReactNode } from "react";

interface RowTagParts {
  readonly label: string;
  readonly tone: "plain" | "warn";
}

function lookOf(tone: "plain" | "warn"): string {
  const shape = "shrink-0 rounded-[6px] px-[6px] py-px text-[11px] leading-[1.5] font-medium";
  if (tone === "warn") {
    return `${shape} bg-mention-tint text-mention-bar`;
  }
  return `${shape} bg-tint text-muted-foreground`;
}

export function RowTag(parts: RowTagParts): ReactNode {
  return <span className={lookOf(parts.tone)}>{parts.label}</span>;
}
