import type { ReactNode } from "react";

interface StepDetailParts {
  readonly label: string;
  readonly text: string;
}

export function StepDetail(parts: StepDetailParts): ReactNode {
  if (parts.text === "") {
    return null;
  }
  return (
    <section aria-label={parts.label} className="flex min-w-0 flex-col gap-[4px]">
      <p className="text-[11px] font-medium tracking-wide text-faint uppercase">{parts.label}</p>
      <pre className="max-h-64 min-w-0 overflow-auto overscroll-contain rounded-[8px] bg-muted px-[10px] py-[8px] font-mono text-[12px] leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
        {parts.text}
      </pre>
    </section>
  );
}
