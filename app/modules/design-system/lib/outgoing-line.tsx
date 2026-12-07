import type { ReactNode } from "react";

interface OutgoingLineParts {
  readonly text: string;
  readonly status: string;
  readonly failed: boolean;
  readonly children?: ReactNode;
}

function bubbleLook(failed: boolean): string {
  const shape =
    "ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-[12px] bg-tint px-[12px] py-[8px] text-[14px] leading-[1.5] text-foreground transition-opacity duration-200 ease-out";
  if (failed) {
    return `${shape} ring-1 ring-destructive/40`;
  }
  return `${shape} opacity-70`;
}

function statusLook(failed: boolean): string {
  if (failed) {
    return "ml-auto flex items-center gap-[8px] text-[12px] text-destructive";
  }
  return "ml-auto text-[12px] text-faint";
}

export function OutgoingLine(parts: OutgoingLineParts): ReactNode {
  return (
    <li
      aria-label={parts.status}
      className="flex min-w-0 flex-col gap-[2px] px-[18px] py-[3px] motion-safe:animate-rise-in max-md:px-[12px]"
      data-look="person"
    >
      <p className={bubbleLook(parts.failed)}>{parts.text}</p>
      <output className={statusLook(parts.failed)}>
        {parts.status}
        {parts.children}
      </output>
    </li>
  );
}
