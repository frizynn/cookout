import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface FileRowParts {
  readonly name: string;
  readonly folder: boolean;
  readonly detail: string;
  readonly value: string;
  readonly onOpen: (value: string) => void;
}

function iconOf(folder: boolean): "folder" | "file" {
  if (folder) {
    return "folder";
  }
  return "file";
}

export function FileRow(parts: FileRowParts): ReactNode {
  const { onOpen, value } = parts;
  const handleClick = useCallback(() => {
    onOpen(value);
  }, [onOpen, value]);
  return (
    <li>
      <button
        className="flex h-[30px] w-full items-center gap-[8px] rounded-[6px] px-[8px] text-left text-[13px] hover:bg-hover max-md:h-[40px] [&>svg]:text-muted-foreground"
        onClick={handleClick}
        type="button"
      >
        <AgentIcon name={iconOf(parts.folder)} size={15} />
        <span className="min-w-0 flex-1 truncate font-mono text-[12.5px]">{parts.name}</span>
        <span className="shrink-0 text-[11.5px] text-faint tabular-nums">{parts.detail}</span>
      </button>
    </li>
  );
}
