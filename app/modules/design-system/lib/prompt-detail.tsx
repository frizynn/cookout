import type { ReactNode } from "react";

interface PromptDetailParts {
  readonly mono: boolean;
  readonly children: ReactNode;
}

const MONO = "whitespace-pre-wrap break-all font-mono text-[12.5px]";
const SANS = "text-[14px]";

function fontOf(mono: boolean): string {
  if (mono) {
    return MONO;
  }
  return SANS;
}

export function PromptDetail(parts: PromptDetailParts): ReactNode {
  const font = fontOf(parts.mono);
  return (
    <div
      className={`mt-[8px] max-h-[40vh] overflow-auto rounded-[8px] border bg-background px-[10px] py-[8px] ${font}`}
    >
      {parts.children}
    </div>
  );
}
