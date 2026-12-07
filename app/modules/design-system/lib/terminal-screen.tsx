import type { ReactNode } from "react";

interface TerminalScreenParts {
  readonly label: string;
  readonly status: string;
  readonly mount: (element: EventTarget | null) => () => void;
  readonly children?: ReactNode;
}

export function TerminalScreen(parts: TerminalScreenParts): ReactNode {
  const { mount } = parts;
  return (
    <section
      aria-label={parts.label}
      className="m-[16px] flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-[#16181d] text-[#d6d9df] max-md:m-[8px]"
    >
      <p className="shrink-0 border-b border-white/10 px-[14px] py-[8px] font-mono text-[12px] text-[#9aa1ad]">
        {parts.status}
      </p>
      <div className="min-h-0 flex-1 overflow-hidden py-[6px] pl-[10px] max-md:pl-[4px]" ref={mount} />
      {parts.children}
    </section>
  );
}
