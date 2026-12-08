import type { ComposerImages } from "./composer-images.ts";
import type { ReactNode } from "react";
import { RoundAttachButton } from "./round-attach-button.tsx";
import { RoundSendButton } from "./round-send-button.tsx";
import { StopButton } from "./stop-button.tsx";

interface PlainComposerFootParts {
  readonly chips: readonly string[];
  readonly send: string;
  readonly ready: boolean;
  readonly stop: string;
  readonly onStop: (() => void) | null;
  readonly images: ComposerImages | null;
  readonly children: ReactNode;
}

export function PlainComposerFoot(parts: PlainComposerFootParts): ReactNode {
  const handleStop = parts.onStop;
  const { images } = parts;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-[6px]">
      {images !== null && <RoundAttachButton images={images} />}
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
      <span className="ml-auto flex shrink-0 items-center gap-[6px]">
        {handleStop !== null && <StopButton label={parts.stop} onStop={handleStop} />}
        <RoundSendButton disabled={!parts.ready} label={parts.send} />
      </span>
    </div>
  );
}
