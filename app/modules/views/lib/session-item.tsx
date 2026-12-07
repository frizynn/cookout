import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionEntryLine } from "./session-entry-line.tsx";
import { SessionSteps } from "./session-steps.tsx";
import type { TranscriptItem } from "./session-items.ts";

interface SessionItemProps {
  readonly item: TranscriptItem;
  readonly view: HostSessionView;
}

export function SessionItem(props: SessionItemProps): ReactNode {
  const { item } = props;
  if (item.kind === "steps") {
    return <SessionSteps run={item} />;
  }
  return <SessionEntryLine entry={item.entry} view={props.view} />;
}
