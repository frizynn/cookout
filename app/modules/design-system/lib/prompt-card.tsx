import type { MouseEvent, ReactNode } from "react";
import { PromptFrame } from "./prompt-frame.tsx";
import { useCallback } from "react";

interface PromptCardParts {
  readonly label: string;
  readonly question: string;
  readonly choices: readonly string[];
  readonly onChoose: (choice: string) => void;
  readonly hint: string;
  readonly children?: ReactNode;
}

export function PromptCard(parts: PromptCardParts): ReactNode {
  const { onChoose } = parts;
  const handleChoose = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onChoose(event.currentTarget.value);
    },
    [onChoose],
  );
  return (
    <PromptFrame label={parts.label} question={parts.question}>
      {parts.children}
      <div className="mt-[8px] flex flex-wrap gap-[8px]">
        {parts.choices.map((choice) => (
          <button
            className="rounded-[8px] border bg-background px-[12px] py-[6px] text-left text-[13px]"
            key={choice}
            onClick={handleChoose}
            type="button"
            value={choice}
          >
            {choice}
          </button>
        ))}
      </div>
      {parts.hint !== "" && <p className="mt-[8px] text-[12px] text-muted-foreground">{parts.hint}</p>}
    </PromptFrame>
  );
}
