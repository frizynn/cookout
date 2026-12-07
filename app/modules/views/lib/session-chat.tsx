import { ScrollArea, TranscriptLine, TranscriptList } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { QuietButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { SessionOutgoing } from "./session-outgoing.tsx";
import { ThinkingLine } from "../../design-system/agent-page.tsx";

const TEXT = {
  earlier: "Show earlier",
  empty: "Nothing said yet.",
  label: "Chat",
  loading: "Reading the session…",
  roles: { agent: "Agent", note: "Note", person: "Person", tool: "Tool" },
  thinking: "Working…",
  toEnd: "Go to the end",
} as const;

interface SessionChatProps {
  readonly view: HostSessionView;
}

function shownCount(view: HostSessionView): { readonly count: number; readonly thinking: boolean } {
  const { chat } = view;
  const thinking = view.working && chat.outgoing === null;
  return { count: chat.entries.length + Number(thinking) + Number(chat.outgoing !== null), thinking };
}

export function SessionChat(props: SessionChatProps): ReactNode {
  const { view } = props;
  const { chat, store } = view;
  const handleEarlier = store.older;
  const { count, thinking } = shownCount(view);
  return (
    <ScrollArea count={count} label={TEXT.label} toEnd={TEXT.toEnd}>
      {chat.before !== null && <QuietButton onClick={handleEarlier}>{TEXT.earlier}</QuietButton>}
      {chat.refusal !== null && <Alert>{chat.refusal.message}</Alert>}
      {!chat.loaded && <p className="sr-only">{TEXT.loading}</p>}
      <TranscriptList label={TEXT.label}>
        {chat.entries.map((entry) => (
          <TranscriptLine key={entry.id} label={TEXT.roles[entry.role]} role={entry.role} text={entry.text} />
        ))}
        <SessionOutgoing view={view} />
        {thinking && <ThinkingLine label={TEXT.thinking} />}
      </TranscriptList>
    </ScrollArea>
  );
}
