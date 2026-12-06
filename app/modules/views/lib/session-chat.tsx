import { ScrollArea, TranscriptLine, TranscriptList } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { QuietButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

const TEXT = {
  earlier: "Show earlier",
  empty: "Nothing said yet.",
  label: "Chat",
  loading: "Reading the session…",
  roles: { agent: "Agent", note: "Note", person: "Person", tool: "Tool" },
} as const;

interface SessionChatProps {
  readonly view: HostSessionView;
}

export function SessionChat(props: SessionChatProps): ReactNode {
  const { chat, store } = props.view;
  const handleEarlier = store.older;
  return (
    <ScrollArea count={chat.entries.length} label={TEXT.label}>
      {chat.before !== null && <QuietButton onClick={handleEarlier}>{TEXT.earlier}</QuietButton>}
      {chat.refusal !== null && <Alert>{chat.refusal.message}</Alert>}
      {!chat.loaded && <p className="sr-only">{TEXT.loading}</p>}
      <TranscriptList label={TEXT.label}>
        {chat.entries.map((entry) => (
          <TranscriptLine key={entry.id} label={TEXT.roles[entry.role]} role={entry.role} text={entry.text} />
        ))}
      </TranscriptList>
    </ScrollArea>
  );
}
