import type { AgentIconName } from "./agent-icon.tsx";
import { ChoiceCard } from "./choice-card.tsx";
import type { ReactNode } from "react";

interface ChoiceCardsChoice {
  readonly value: string;
  readonly title: string;
  readonly detail: string;
  readonly icon: AgentIconName;
}

interface ChoiceCardsParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly choices: readonly ChoiceCardsChoice[];
  readonly children?: ReactNode;
}

export function ChoiceCards(parts: ChoiceCardsParts): ReactNode {
  const { name, value } = parts;
  return (
    <fieldset className="flex min-w-0 flex-col gap-[2px]">
      <legend className="sr-only">{parts.label}</legend>
      {parts.choices.map((choice) => (
        <ChoiceCard
          checked={choice.value === value}
          detail={choice.detail}
          icon={choice.icon}
          key={choice.value}
          name={name}
          title={choice.title}
          value={choice.value}
        />
      ))}
      {parts.children}
    </fieldset>
  );
}
