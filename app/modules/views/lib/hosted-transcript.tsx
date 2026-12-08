import { ScrollArea, TranscriptList } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { HostedOutgoing } from "./hosted-outgoing.tsx";
import type { HostedView } from "./use-hosted.ts";
import { QuietButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { SessionEntryLine } from "./session-entry-line.tsx";
import { ThinkingLine } from "../../design-system/agent-page.tsx";
import { clockIn } from "../../format/index.ts";
import { useMemo } from "react";

const TEXT = {
  earlier: "Ver lo anterior",
  label: "Chat",
  roles: { agent: "Bot", note: "Nota", person: "Vos", tool: "Herramienta" },
  thinking: (name: string) => `${name} está pensando…`,
  toEnd: "Ir al final",
} as const;

const FIRST = 0;
const STEP = 1;
const LAST = -1;
const NONE = 0;

interface TranscriptLined {
  readonly entry: HostSessionView["chat"]["entries"][number];
  readonly look: {
    readonly fresh: boolean;
    readonly by: { readonly author: string; readonly face: string; readonly first: boolean };
    readonly roles: typeof TEXT.roles;
  };
}

interface Lining {
  readonly entries: HostSessionView["chat"]["entries"];
  readonly settled: readonly string[];
  readonly face: string;
  readonly title: string;
  readonly zone: string;
}

function authorOf(title: string, at: string, zone: string): string {
  if (at === "") {
    return title;
  }
  return `${title} · ${clockIn({ iso: at, timeZone: zone })}`;
}

function linesOf({ entries, face, settled, title, zone }: Lining): readonly TranscriptLined[] {
  return entries.map((entry, at) => ({
    entry,
    look: {
      by: {
        author: authorOf(title, entry.at ?? "", zone),
        face,
        first: at === FIRST || (entries[at - STEP] ?? entry).role !== entry.role,
      },
      fresh: !settled.includes(entry.id),
      roles: TEXT.roles,
    },
  }));
}

interface HostedTranscriptProps {
  readonly view: HostedView;
  readonly chat: HostSessionView;
}

function isAwaited(chat: HostSessionView): boolean {
  const { entries, sent } = chat.chat;
  const roles = entries.map((entry) => entry.role);
  return sent > NONE && roles.at(LAST) === "person";
}

function isThinking(chat: HostSessionView): boolean {
  return chat.chat.outgoing === null && (chat.working || isAwaited(chat));
}

export function HostedTranscript(props: HostedTranscriptProps): ReactNode {
  const { chat, view } = props;
  const { entries, settled } = chat.chat;
  const { face, title } = view;
  const { zone } = view;
  const lines = useMemo(() => linesOf({ entries, face, settled, title, zone }), [entries, face, settled, title, zone]);
  const handleEarlier = chat.store.older;
  const count = entries.length + Number(isThinking(chat)) + Number(chat.chat.outgoing !== null);
  return (
    <ScrollArea count={count} label={TEXT.label} toEnd={TEXT.toEnd}>
      {chat.chat.before !== null && <QuietButton onClick={handleEarlier}>{TEXT.earlier}</QuietButton>}
      <TranscriptList label={TEXT.label}>
        {lines.map((line) => (
          <SessionEntryLine entry={line.entry} key={line.entry.id} look={line.look} view={chat} />
        ))}
        <HostedOutgoing chat={chat} />
        {isThinking(chat) && <ThinkingLine label={TEXT.thinking(view.title)} />}
      </TranscriptList>
    </ScrollArea>
  );
}
