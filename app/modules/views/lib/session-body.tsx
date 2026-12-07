import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionActions } from "./session-actions.tsx";
import { SessionChat } from "./session-chat.tsx";
import type { SessionRoute } from "../../paths/index.ts";
import { SessionTerminal } from "./session-terminal.tsx";

interface SessionBodyProps {
  readonly route: SessionRoute;
  readonly view: HostSessionView;
}

export function SessionBody(props: SessionBodyProps): ReactNode {
  const { view } = props;
  if (props.route.tab === "terminal") {
    return <SessionTerminal route={props.route} title={view.title} />;
  }
  return (
    <>
      <SessionChat view={view} />
      {view.chat.refusal === null && <SessionActions view={view} />}
    </>
  );
}
