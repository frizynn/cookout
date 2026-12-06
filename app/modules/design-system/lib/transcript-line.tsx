import type { ReactNode } from "react";

const LOOKS = {
  agent: "whitespace-pre-wrap break-words text-[14px] leading-[1.55] text-foreground",
  note: "truncate text-center text-[12px] leading-[1.4] text-faint",
  person:
    "ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-[12px] bg-tint px-[12px] py-[8px] text-[14px] leading-[1.5] text-foreground",
  tool: "truncate font-mono text-[12.5px] leading-[1.5] text-muted-foreground before:mr-[8px] before:content-['>_']",
} as const;

interface TranscriptLineParts {
  readonly role: keyof typeof LOOKS;
  readonly text: string;
  readonly label: string;
}

export function TranscriptLine(parts: TranscriptLineParts): ReactNode {
  return (
    <li
      aria-label={parts.label}
      className="flex min-w-0 flex-col px-[18px] py-[3px] max-md:px-[12px]"
      data-look={parts.role}
    >
      <p className={LOOKS[parts.role]} title={parts.text}>
        {parts.text}
      </p>
    </li>
  );
}
