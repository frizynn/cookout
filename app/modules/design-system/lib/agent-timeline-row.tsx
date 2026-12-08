import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

const TONES = {
  alert: "bg-destructive/10 text-destructive",
  auto: "bg-tint text-muted-foreground",
  change: "bg-mention-tint text-mention-fg",
  chat: "bg-link/10 text-link",
  plain: "bg-tint text-foreground",
  sent: "bg-online-tint text-online",
} as const;

type AgentTimelineTone = keyof typeof TONES;

interface AgentTimelineRowParts {
  readonly icon: AgentIconName;
  readonly tone: AgentTimelineTone;
  readonly tag: string;
  readonly text: string;
  readonly time: string;
  readonly detail: string;
  readonly children?: ReactNode;
}

export function AgentTimelineRow(parts: AgentTimelineRowParts): ReactNode {
  return (
    <li
      className="group flex min-h-[32px] items-center gap-[8px] rounded-[6px] text-[13px] max-md:min-h-[48px]"
      title={parts.detail}
    >
      <span className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[6px] ${TONES[parts.tone]}`}>
        <AgentIcon name={parts.icon} size={13} />
      </span>
      <span className="min-w-0 flex-1 truncate">{parts.text}</span>
      <span className="flex shrink-0 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:gap-[6px] max-md:opacity-100">
        {parts.children}
      </span>
      <span className="shrink-0 text-[11.5px] text-muted-foreground">{parts.tag}</span>
      <span className="w-[38px] shrink-0 text-right text-[12px] text-muted-foreground tabular-nums">{parts.time}</span>
    </li>
  );
}

export type { AgentTimelineTone };
