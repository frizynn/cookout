import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionEntryLine } from "./session-entry-line.tsx";
import { SessionImages } from "./session-images.tsx";
import { SessionSteps } from "./session-steps.tsx";
import { TranscriptImages } from "../../design-system/agent-page.tsx";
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
  if (item.kind === "images") {
    return (
      <TranscriptImages>
        <SessionImages images={item.images} place={props.view.place} />
      </TranscriptImages>
    );
  }
  return <SessionEntryLine entry={item.entry} view={props.view} />;
}
