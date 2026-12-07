import type { ReactNode } from "react";

interface StopButtonParts {
  readonly label: string;
  readonly onStop: () => void;
}

export function StopButton(parts: StopButtonParts): ReactNode {
  const handleStop = parts.onStop;
  return (
    <button
      aria-label={parts.label}
      className="ml-auto inline-flex h-[28px] shrink-0 items-center gap-[6px] rounded-[8px] border px-[10px] text-[13px] font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-hover active:scale-[0.96] max-md:h-[36px]"
      onClick={handleStop}
      title={parts.label}
      type="button"
    >
      <span aria-hidden="true" className="size-[9px] rounded-[2px] bg-current" />
      {parts.label}
    </button>
  );
}
