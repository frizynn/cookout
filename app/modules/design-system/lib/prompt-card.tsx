import type { MouseEvent, ReactNode } from "react";
import { useCallback } from "react";

interface PromptCardParts {
  readonly label: string;
  readonly question: string;
  readonly choices: readonly string[];
  readonly onChoose: (choice: string) => void;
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
    <section
      aria-label={parts.label}
      className="mx-auto mb-[8px] w-full max-w-[824px] rounded-[12px] border border-mention-bar/40 bg-mention-tint px-[14px] py-[12px] max-md:mx-[8px] max-md:w-auto"
    >
      <p className="text-[14px] font-medium">{parts.question}</p>
      <div className="mt-[8px] flex flex-wrap gap-[8px]">
        {parts.choices.map((choice) => (
          <button
            className="rounded-[8px] border bg-background px-[12px] py-[6px] text-[13px]"
            key={choice}
            onClick={handleChoose}
            type="button"
            value={choice}
          >
            {choice}
          </button>
        ))}
      </div>
    </section>
  );
}
