import type { HostSessionView } from "./use-host-session.ts";
import { MarkdownText } from "./markdown-text.tsx";
import type { ReactNode } from "react";
import type { SaidEntry } from "./session-items.ts";
import { TranscriptLine } from "../../design-system/layout.tsx";
import { useMemo } from "react";

const TEXT = { roles: { agent: "Agent", note: "Note", person: "Person", tool: "Tool" } } as const;

const NO_MENTIONS: readonly never[] = [];

interface SessionEntryLineProps {
  readonly entry: SaidEntry;
  readonly view: HostSessionView;
}

export function SessionEntryLine(props: SessionEntryLineProps): ReactNode {
  const { entry } = props;
  const message = useMemo(() => ({ mentions: NO_MENTIONS, text: entry.text }), [entry.text]);
  if (entry.role !== "agent" && entry.role !== "person") {
    return <TranscriptLine label={TEXT.roles[entry.role]} role={entry.role} text={entry.text} />;
  }
  return (
    <TranscriptLine label={TEXT.roles[entry.role]} role={entry.role} text={entry.text}>
      <MarkdownText me={props.view.me} message={message} />
    </TranscriptLine>
  );
}
