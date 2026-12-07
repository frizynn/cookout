import type { ReactNode } from "react";

interface PromptFrameParts {
  readonly label: string;
  readonly question: string;
  readonly children: ReactNode;
}

export function PromptFrame(parts: PromptFrameParts): ReactNode {
  return (
    <section
      aria-label={parts.label}
      className="mx-auto mb-[8px] w-full max-w-[824px] rounded-[12px] border border-mention-bar/40 bg-mention-tint px-[14px] py-[12px] max-md:mx-[8px] max-md:w-auto"
    >
      <p className="text-[14px] font-medium">{parts.question}</p>
      {parts.children}
    </section>
  );
}
