import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionActions } from "./session-actions.tsx";
import { SessionChat } from "./session-chat.tsx";
import { SessionTerminal } from "./session-terminal.tsx";

interface SessionBodyProps {
  readonly tab: "chat" | "terminal";
  readonly view: HostSessionView;
}

export function SessionBody(props: SessionBodyProps): ReactNode {
  const { view } = props;
  if (props.tab === "terminal") {
    return <SessionTerminal view={view} />;
  }
  return (
    <>
      <SessionChat view={view} />
      {view.chat.refusal === null && <SessionActions view={view} />}
    </>
  );
}
