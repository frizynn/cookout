import type { HostSessionView } from "./use-host-session.ts";
import { MarkdownText } from "./markdown-text.tsx";
import type { ReactNode } from "react";
import type { SaidEntry } from "./session-items.ts";
import { SessionImages } from "./session-images.tsx";
import { TranscriptLine } from "../../design-system/layout.tsx";
import { signedOf } from "../../format/index.ts";
import { useMemo } from "react";

const TEXT = { roles: { agent: "Agent", note: "Note", person: "Person", tool: "Tool" } } as const;

const NO_MENTIONS: readonly never[] = [];

type Roles = Readonly<Record<SaidEntry["role"], string>>;

interface EntryLook {
  readonly roles: Roles;
  readonly fresh: boolean;
  readonly by: { readonly author: string; readonly face: string; readonly first: boolean };
}

interface SessionEntryLineProps {
  readonly entry: SaidEntry;
  readonly view: HostSessionView;
  readonly look?: EntryLook;
}

function rolesOf(look: EntryLook | null): Roles {
  if (look === null) {
    return TEXT.roles;
  }
  return look.roles;
}

interface Faced {
  readonly by: EntryLook["by"] | null;
  readonly fresh: boolean;
}

function facedOf(look: EntryLook | null): Faced {
  if (look === null) {
    return { by: null, fresh: false };
  }
  return { by: look.by, fresh: look.fresh };
}

function shownOf(entry: SaidEntry): ReturnType<typeof signedOf> {
  if (entry.role !== "person") {
    return { signer: null, text: entry.text };
  }
  return signedOf(entry.text);
}

export function SessionEntryLine(props: SessionEntryLineProps): ReactNode {
  const { entry } = props;
  const look = props.look ?? null;
  const label = rolesOf(look)[entry.role];
  const { by, fresh } = facedOf(look);
  const signed = useMemo(() => shownOf(entry), [entry]);
  const message = useMemo(() => ({ mentions: NO_MENTIONS, text: signed.text }), [signed.text]);
  if (entry.role !== "agent" && entry.role !== "person") {
    return <TranscriptLine by={by} fresh={fresh} label={label} role={entry.role} text={entry.text} />;
  }
  return (
    <TranscriptLine by={by} fresh={fresh} label={label} role={entry.role} signer={signed.signer} text={signed.text}>
      <MarkdownText me={props.view.me} message={message} session />
      <SessionImages images={entry.images} place={props.view.place} />
    </TranscriptLine>
  );
}
