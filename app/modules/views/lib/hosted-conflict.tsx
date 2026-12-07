import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  lead: "The bot changed this file while you were editing it. The box now holds its new version; your text was not saved:",
} as const;

interface HostedConflictProps {
  readonly view: HostedView;
}

export function HostedConflictNotice(props: HostedConflictProps): ReactNode {
  const { conflict } = props.view.state;
  if (conflict === null) {
    return null;
  }
  return (
    <div
      className="flex flex-col gap-[6px] rounded-[12px] border border-mention-bar/40 bg-mention-tint p-[12px] text-[13px]"
      role="alert"
    >
      <p className="font-medium">{conflict.reason}</p>
      <p>{TEXT.lead}</p>
      <pre className="max-h-[200px] overflow-auto rounded-[6px] bg-background p-[8px] font-mono text-[12.5px] whitespace-pre-wrap">
        {conflict.yours}
      </pre>
    </div>
  );
}
