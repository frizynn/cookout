import type { DoneNote } from "../../unread/index.ts";
import { DoneNoteBar } from "./done-note-bar.tsx";
import { InboxKeysBar } from "./inbox-keys-bar.tsx";
import type { ReactNode } from "react";

interface InboxFooterProps {
  readonly doneNote: DoneNote;
}

export function InboxFooter(props: InboxFooterProps): ReactNode {
  return (
    <footer className="relative shrink-0">
      <DoneNoteBar doneNote={props.doneNote} />
      <InboxKeysBar />
    </footer>
  );
}
