import type { ReactNode } from "react";

interface TerminalScreenParts {
  readonly label: string;
  readonly status: string;
  readonly text: string;
}

export function TerminalScreen(parts: TerminalScreenParts): ReactNode {
  return (
    <section
      aria-label={parts.label}
      className="m-[16px] flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-[#16181d] text-[#d6d9df] max-md:m-[8px]"
    >
      <p className="shrink-0 border-b border-white/10 px-[14px] py-[8px] font-mono text-[12px] text-[#9aa1ad]">
        {parts.status}
      </p>
      <pre className="min-h-0 flex-1 overflow-auto px-[14px] py-[10px] font-mono text-[12.5px] leading-[1.45] whitespace-pre max-md:text-[10.5px]">
        {parts.text}
      </pre>
    </section>
  );
}
