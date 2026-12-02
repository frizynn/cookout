import type { ReactNode } from "react";

const SHAPE = "shrink-0 rounded-full px-[10px] py-[3px] text-[12px] leading-[1.4] whitespace-nowrap";

const TONES = {
  amber: `${SHAPE} bg-mention-bar/12 text-mention-bar`,
  gray: `${SHAPE} bg-tint text-muted-foreground`,
  green: `${SHAPE} bg-online/12 text-online`,
} as const;

interface StatusPillParts {
  readonly label: string;
  readonly tone: keyof typeof TONES;
}

export function StatusPill(parts: StatusPillParts): ReactNode {
  return (
    <span className={TONES[parts.tone]} data-look="pill">
      {parts.label}
    </span>
  );
}
