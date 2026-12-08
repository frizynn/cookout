import { ScrollArea, TranscriptList } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { QuietButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { SessionChatEnd } from "./session-chat-end.tsx";
import { SessionItem } from "./session-item.tsx";
import { transcriptItems } from "../../format/index.ts";
import { useMemo } from "react";
import { useWorkingFor } from "./use-step-span.ts";

const TEXT = {
  earlier: "Show earlier",
  empty: "Nothing said yet.",
  label: "Chat",
  loading: "Reading the session…",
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

function thinkingOf(thinking: boolean, working: string): string | null {
  if (!thinking) {
    return null;
  }
  return working;
}

function itemKey(item: ReturnType<typeof transcriptItems>[number]): string {
  if (item.kind === "steps") {
    return item.id;
  }
  if (item.kind === "images") {
    return `${item.id}:images`;
  }
  return item.entry.id;
}

export function SessionChat(props: SessionChatProps): ReactNode {
  const { view } = props;
  const { chat, store } = view;
  const handleEarlier = store.older;
  const { count, thinking } = shownCount(view);
  const working = useWorkingFor({ entries: chat.entries, fallback: TEXT.thinking });
  const items = useMemo(
    () => transcriptItems({ entries: chat.entries, working: view.working }),
    [chat.entries, view.working],
  );
  return (
    <ScrollArea count={count} label={TEXT.label} toEnd={TEXT.toEnd}>
      {chat.before !== null && <QuietButton onClick={handleEarlier}>{TEXT.earlier}</QuietButton>}
      {chat.refusal !== null && <Alert>{chat.refusal.message}</Alert>}
      {!chat.loaded && <p className="sr-only">{TEXT.loading}</p>}
      <TranscriptList label={TEXT.label}>
        {items.map((item) => (
          <SessionItem item={item} key={itemKey(item)} view={view} />
        ))}
        <SessionChatEnd thinking={thinkingOf(thinking, working)} view={view} />
      </TranscriptList>
    </ScrollArea>
  );
}
