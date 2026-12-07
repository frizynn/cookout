import type { ReactNode } from "react";

interface ThinkingLineParts {
  readonly label: string;
}

const DOTS = ["[animation-delay:0ms]", "[animation-delay:200ms]", "[animation-delay:400ms]"] as const;

export function ThinkingLine(parts: ThinkingLineParts): ReactNode {
  return (
    <li
      aria-live="polite"
      className="flex items-center gap-[8px] px-[18px] py-[6px] text-[13px] text-muted-foreground motion-safe:animate-rise-in max-md:px-[12px]"
    >
      <span aria-hidden="true" className="inline-flex gap-[3px]">
        {DOTS.map((delay) => (
          <span
            className={`h-[6px] w-[6px] rounded-full bg-muted-foreground motion-safe:animate-thinking ${delay}`}
            key={delay}
          />
        ))}
      </span>
      <span>{parts.label}</span>
    </li>
  );
}
