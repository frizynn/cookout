import { AgentIcon } from "./agent-icon.tsx";
import { DiffLines } from "./diff-lines.tsx";
import { DiffStat } from "./diff-stat.tsx";
import type { ReactNode } from "react";

interface DiffFileParts {
  readonly path: string;
  readonly status: string;
  readonly added: number;
  readonly removed: number;
  readonly patch: string;
}

export function DiffFile(parts: DiffFileParts): ReactNode {
  return (
    <details className="group overflow-hidden rounded-[10px] border bg-background" open>
      <summary className="flex h-[34px] cursor-pointer list-none items-center gap-[8px] border-b bg-muted px-[8px] text-[12.5px] select-none group-not-open:border-b-0 [&::-webkit-details-marker]:hidden [&>svg:first-child]:text-muted-foreground [&>svg:first-child]:transition-transform group-open:[&>svg:first-child]:rotate-90">
        <AgentIcon name="fold" size={14} />
        <span className="min-w-0 flex-1 truncate font-mono" title={parts.path}>
          {parts.path}
        </span>
        {parts.status !== "changed" && <span className="text-[11.5px] text-muted-foreground">{parts.status}</span>}
        <DiffStat added={parts.added} removed={parts.removed} />
      </summary>
      <DiffLines patch={parts.patch} />
    </details>
  );
}
