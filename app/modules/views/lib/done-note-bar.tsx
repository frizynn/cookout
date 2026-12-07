import type { DoneNote } from "../../unread/index.ts";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = { undo: "Undo" } as const;

interface DoneNoteBarProps {
  readonly doneNote: DoneNote;
}

export function DoneNoteBar(props: DoneNoteBarProps): ReactNode {
  const { doneNote } = props;
  const shown = useSyncExternalStore(doneNote.subscribe, doneNote.snapshot);
  const handleUndo = doneNote.undo;
  return (
    shown !== null && (
      <output className="absolute inset-x-0 bottom-[calc(100%+12px)] z-20 mx-auto flex w-max max-w-[calc(100%-24px)] items-center gap-3 rounded-[12px] bg-foreground py-[6px] pr-[6px] pl-[14px] text-[13px] text-background shadow-[0_8px_24px_oklch(0_0_0/0.18),0_2px_6px_oklch(0_0_0/0.12)]">
        <span className="min-w-0 truncate">{shown.text}</span>
        <button
          className="shrink-0 rounded-[8px] bg-background/15 px-[12px] py-[6px] font-semibold hover:bg-background/25"
          onClick={handleUndo}
          type="button"
        >
          {TEXT.undo}
        </button>
      </output>
    )
  );
}
