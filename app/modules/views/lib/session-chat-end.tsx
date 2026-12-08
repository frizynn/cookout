import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionGallery } from "./session-gallery.tsx";
import { SessionOutgoing } from "./session-outgoing.tsx";
import { ThinkingLine } from "../../design-system/agent-page.tsx";

interface SessionChatEndProps {
  readonly view: HostSessionView;
  readonly thinking: string | null;
}

export function SessionChatEnd(props: SessionChatEndProps): ReactNode {
  const { thinking, view } = props;
  return (
    <>
      <SessionOutgoing view={view} />
      {thinking !== null && <ThinkingLine label={thinking} />}
      <SessionGallery place={view.place} seen={view.chat.entries.length} />
    </>
  );
}
