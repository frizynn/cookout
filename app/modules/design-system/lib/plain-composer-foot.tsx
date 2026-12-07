import type { ReactNode } from "react";
import { StopButton } from "./stop-button.tsx";

interface PlainComposerFootParts {
  readonly chips: readonly string[];
  readonly send: string;
  readonly busy: boolean;
  readonly stop: string;
  readonly onStop: (() => void) | null;
  readonly children: ReactNode;
}

const SEND =
  "h-[28px] shrink-0 rounded-[8px] bg-foreground px-[12px] text-[13px] font-medium text-background transition-[opacity,scale] duration-150 ease-out enabled:active:scale-[0.96] disabled:opacity-50 max-md:h-[36px]";

function sendClassOf(stopping: boolean): string {
  if (stopping) {
    return SEND;
  }
  return `ml-auto ${SEND}`;
}

export function PlainComposerFoot(parts: PlainComposerFootParts): ReactNode {
  const handleStop = parts.onStop;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-[6px]">
      {parts.children}
      {parts.chips.map((chip) => (
        <span
          className="max-w-full truncate rounded-[6px] bg-muted px-[8px] py-[2px] text-[12px] text-muted-foreground"
          data-chip=""
          key={chip}
        >
          {chip}
        </span>
      ))}
      {handleStop !== null && <StopButton label={parts.stop} onStop={handleStop} />}
      <button className={sendClassOf(handleStop !== null)} disabled={parts.busy} type="submit">
        {parts.send}
      </button>
    </div>
  );
}
