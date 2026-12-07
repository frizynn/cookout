import { Alert } from "../../design-system/content.tsx";
import { GoalCard } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { useSessionStatus } from "./use-session-status.ts";

const TEXT = {
  goal: "Goal",
  limited: (until: string) => `It hit its usage limit. It can go on at ${until}.`,
} as const;

interface SessionNotesProps {
  readonly view: HostSessionView;
}

export function SessionNotes(props: SessionNotesProps): ReactNode {
  const { goal, limitedUntil } = useSessionStatus(props.view.chat.status);
  return (
    <>
      {goal !== null && <GoalCard label={TEXT.goal} text={goal} />}
      {limitedUntil !== null && <Alert>{TEXT.limited(limitedUntil)}</Alert>}
    </>
  );
}
