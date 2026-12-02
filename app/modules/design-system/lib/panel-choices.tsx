import { useCallback, useId } from "react";
import { OptionRow } from "./option-row.tsx";
import type { OptionRowsParts } from "./option-rows-parts.ts";
import type { ReactNode } from "react";

export function PanelChoices(parts: OptionRowsParts): ReactNode {
  const labelId = useId();
  const { onChoose } = parts;
  const handleChoose = useCallback(
    (value: string) => {
      onChoose(value);
    },
    [onChoose],
  );
  return (
    <section aria-labelledby={labelId} className="flex flex-col gap-1.5">
      <h3 className="px-1 text-[12.5px] font-medium text-muted-foreground" id={labelId}>
        {parts.label}
      </h3>
      <div
        aria-labelledby={labelId}
        className="flex flex-col gap-0.5 rounded-[14px] border bg-raised p-1"
        role="radiogroup"
      >
        {parts.choices.map((choice) => (
          <OptionRow
            choice={choice}
            chosen={choice.name === parts.value}
            key={choice.name}
            name={labelId}
            onChoose={handleChoose}
          />
        ))}
      </div>
    </section>
  );
}
