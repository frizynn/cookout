import type { EditorTab } from "./editor-tab-context.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface EditorTabButtonParts {
  readonly tab: EditorTab;
  readonly label: string;
  readonly shown: boolean;
  readonly onShow: (tab: EditorTab) => void;
}

const SHAPE =
  "inline-flex h-[28px] flex-1 items-center justify-center rounded-[7px] px-[12px] text-[12.5px] font-medium transition-transform duration-100 ease-out active:scale-[0.97] max-md:h-[40px] max-md:text-[14px]";

function lookOf(shown: boolean): string {
  if (shown) {
    return `${SHAPE} bg-raised text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.2)]`;
  }
  return `${SHAPE} text-muted-foreground hover:text-foreground`;
}

export function EditorTabButton(parts: EditorTabButtonParts): ReactNode {
  const { onShow, tab } = parts;
  const handleClick = useCallback(() => {
    onShow(tab);
  }, [onShow, tab]);
  return (
    <button aria-selected={parts.shown} className={lookOf(parts.shown)} onClick={handleClick} role="tab" type="button">
      {parts.label}
    </button>
  );
}
