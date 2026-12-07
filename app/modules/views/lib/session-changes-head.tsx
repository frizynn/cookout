import { AgentLinkButton } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";

const TEXT = { refresh: "Refresh" } as const;

interface SessionChangesHeadProps {
  readonly status: string;
  readonly onRefresh: () => void;
}

export function SessionChangesHead(props: SessionChangesHeadProps): ReactNode {
  const handleRefresh = props.onRefresh;
  return (
    <div className="flex items-center gap-[8px] text-[12.5px] text-muted-foreground">
      <output className="flex-1">{props.status}</output>
      <AgentLinkButton onClick={handleRefresh}>{TEXT.refresh}</AgentLinkButton>
    </div>
  );
}
