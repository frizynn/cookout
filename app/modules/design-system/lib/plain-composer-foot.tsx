import type { ReactNode } from "react";

interface PlainComposerFootParts {
  readonly chips: readonly string[];
  readonly send: string;
  readonly busy: boolean;
}

export function PlainComposerFoot(parts: PlainComposerFootParts): ReactNode {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-[6px]">
      {parts.chips.map((chip) => (
        <span
          className="max-w-full truncate rounded-[6px] bg-muted px-[8px] py-[2px] text-[12px] text-muted-foreground"
          data-chip=""
          key={chip}
        >
          {chip}
        </span>
      ))}
      <button
        className="ml-auto h-[28px] shrink-0 rounded-[8px] bg-foreground px-[12px] text-[13px] font-medium text-background transition-[opacity,scale] duration-150 ease-out enabled:active:scale-[0.96] disabled:opacity-50 max-md:h-[36px]"
        disabled={parts.busy}
        type="submit"
      >
        {parts.send}
      </button>
    </div>
  );
}
