import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { RowIcon } from "./row-icon.tsx";
import { RowText } from "./row-text.tsx";

interface ChoiceCardParts {
  readonly name: string;
  readonly value: string;
  readonly title: string;
  readonly detail: string;
  readonly icon: AgentIconName;
  readonly checked: boolean;
}

const LOOK =
  "flex min-h-[56px] cursor-pointer items-center gap-[12px] rounded-[10px] border border-transparent px-[10px] py-[8px] transition-transform duration-100 ease-out hover:bg-hover active:scale-[0.99] has-checked:border-border has-checked:bg-raised has-checked:shadow-[0_1px_2px_rgb(0_0_0/0.12)] has-focus-visible:ring-2 has-focus-visible:ring-link has-checked:[&_[data-row-icon]]:text-link motion-reduce:transition-none";

export function ChoiceCard(parts: ChoiceCardParts): ReactNode {
  return (
    <label className={LOOK}>
      <input
        className="peer sr-only"
        defaultChecked={parts.checked}
        name={parts.name}
        type="radio"
        value={parts.value}
      />
      <RowIcon icon={parts.icon} />
      <RowText detail={parts.detail} title={parts.title} />
      <span
        aria-hidden="true"
        className="size-[16px] shrink-0 rounded-full border-[1.5px] border-faint peer-checked:border-[5px] peer-checked:border-link"
      />
    </label>
  );
}
