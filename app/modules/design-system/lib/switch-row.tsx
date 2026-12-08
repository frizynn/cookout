import type { AgentIconName } from "./agent-icon.tsx";
import { HOVER_ROW } from "./hover-look.ts";
import type { ReactNode } from "react";
import { RowIcon } from "./row-icon.tsx";
import { RowTag } from "./row-tag.tsx";
import { RowText } from "./row-text.tsx";
import { SwitchMark } from "./switch-mark.tsx";

interface SwitchRowTag {
  readonly label: string;
  readonly tone: "plain" | "warn";
}

interface SwitchRowParts {
  readonly name: string;
  readonly title: string;
  readonly detail: string;
  readonly icon: AgentIconName;
  readonly on: boolean;
  readonly tag: SwitchRowTag | null;
}

export function SwitchRow(parts: SwitchRowParts): ReactNode {
  return (
    <label
      className={`flex min-h-[52px] cursor-pointer items-center gap-[12px] rounded-[10px] px-[10px] py-[8px] ${HOVER_ROW}`}
    >
      <RowIcon icon={parts.icon} />
      <RowText detail={parts.detail} title={parts.title}>
        {parts.tag !== null && <RowTag label={parts.tag.label} tone={parts.tag.tone} />}
      </RowText>
      <input name={parts.name} type="hidden" value="no" />
      <input className="peer sr-only" defaultChecked={parts.on} name={parts.name} type="checkbox" value="yes" />
      <SwitchMark />
    </label>
  );
}
