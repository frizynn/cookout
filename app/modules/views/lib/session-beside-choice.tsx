import type { BesideChoice } from "./use-beside-choices.ts";
import { PopoverPick } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface SessionBesideChoiceProps {
  readonly choice: BesideChoice;
  readonly onPick: (choice: BesideChoice) => void;
}

export function SessionBesideChoice(props: SessionBesideChoiceProps): ReactNode {
  const { choice, onPick } = props;
  const handleClick = useCallback(() => {
    onPick(choice);
  }, [choice, onPick]);
  return (
    <PopoverPick>
      <button
        className="flex w-full flex-col items-start rounded-[8px] px-[8px] py-[6px] text-left hover:bg-hover max-md:py-[10px]"
        onClick={handleClick}
        type="button"
      >
        <span className="w-full truncate text-[13px] font-medium">{choice.name}</span>
        <span className="w-full truncate text-[12px] text-muted-foreground">{choice.detail}</span>
      </button>
    </PopoverPick>
  );
}
