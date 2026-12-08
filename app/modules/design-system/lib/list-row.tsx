import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import { HOVER_ROW } from "./hover-look.ts";
import type { ReactNode } from "react";
import { RowIcon } from "./row-icon.tsx";
import { RowText } from "./row-text.tsx";
import { useCallback } from "react";

interface ListRowParts {
  readonly value: string;
  readonly title: string;
  readonly detail: string;
  readonly icon: AgentIconName;
  readonly label: string;
  readonly mono?: boolean;
  readonly onOpen: (value: string) => void;
  readonly children?: ReactNode;
}

export function ListRow(parts: ListRowParts): ReactNode {
  const { onOpen, value } = parts;
  const handleClick = useCallback(() => {
    onOpen(value);
  }, [onOpen, value]);
  return (
    <div className={`group relative flex items-center rounded-[10px] ${HOVER_ROW}`}>
      <button
        aria-label={parts.label}
        className="flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center gap-[12px] rounded-[10px] px-[10px] py-[6px] text-left focus-visible:ring-2 focus-visible:ring-link focus-visible:outline-none md:group-hover:pr-[48px] [&>svg]:text-faint"
        onClick={handleClick}
        type="button"
      >
        <RowIcon icon={parts.icon} />
        <RowText detail={parts.detail} mono={parts.mono === true} title={parts.title} />
        <AgentIcon name="fold" size={14} />
      </button>
      <span className="absolute right-[6px] flex items-center gap-[2px] opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 max-md:hidden">
        {parts.children}
      </span>
    </div>
  );
}
