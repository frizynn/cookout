import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionContextChip } from "./session-context-chip.tsx";
import { SessionModelChip } from "./session-model-chip.tsx";
import { SessionTasksChip } from "./session-tasks-chip.tsx";
import { useSessionStatus } from "./use-session-status.ts";

const NONE = 0;

interface SessionFootProps {
  readonly view: HostSessionView;
}

export function SessionFoot(props: SessionFootProps): ReactNode {
  const { view } = props;
  const shown = useSessionStatus(view.chat.status);
  return (
    <>
      <SessionModelChip view={view} />
      {shown.percent !== null && <SessionContextChip percent={shown.percent} shown={shown} view={view} />}
      {shown.tasks.length > NONE && <SessionTasksChip tasks={shown.tasks} />}
    </>
  );
}
