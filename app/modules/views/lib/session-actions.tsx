import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { PlainComposer } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { SessionFoot } from "./session-foot.tsx";
import { SessionNotes } from "./session-notes.tsx";
import { SessionPending } from "./session-pending.tsx";
import { SessionPrompt } from "./session-prompt.tsx";
import { useCallback } from "react";
import { useSessionComposer } from "./use-session-composer.ts";

const TEXT = {
  hint: "Enter sends · it reaches the session's terminal signed with your name",
  label: (name: string) => `Write to ${name}`,
  send: "Send",
  stop: "Stop",
  typed: "Write what it should do instead",
} as const;

interface Typed {
  readonly choice: string;
  readonly prompt: string;
}

function typedOf(waiting: HostSessionView["chat"]["waiting"]): Typed | null {
  if (waiting === null || typeof waiting.typed !== "string" || typeof waiting.ref !== "string") {
    return null;
  }
  return { choice: waiting.typed, prompt: waiting.ref };
}

function placeholderOf(typed: Typed | null, title: string): string {
  if (typed !== null) {
    return TEXT.typed;
  }
  return TEXT.label(title);
}

function imagesOf<Images>(typed: Typed | null, images: Images): Images | null {
  if (typed !== null) {
    return null;
  }
  return images;
}

function stopOf(working: boolean, stop: () => void): (() => void) | null {
  if (!working) {
    return null;
  }
  return stop;
}

interface SessionActionsProps {
  readonly view: HostSessionView;
}

export function SessionActions(props: SessionActionsProps): ReactNode {
  const { view } = props;
  const { chat, store, working } = view;
  const typed = typedOf(chat.waiting);
  const label = TEXT.label(view.title);
  const { chips, images, take } = useSessionComposer({ form: label, view });
  const handleSend = useCallback(
    (text: string) => {
      if (typed !== null) {
        store.answer({ choice: typed.choice, kind: "answer", prompt: typed.prompt, text });
        return;
      }
      store.send(text, working, take());
    },
    [store, take, typed, working],
  );
  return (
    <>
      <SessionNotes view={view} />
      {chat.waiting !== null && <SessionPrompt prompt={chat.waiting} view={view} />}
      {chat.pending !== null && <SessionPending pending={chat.pending} view={view} />}
      {chat.sendRefusal !== null && <Alert>{chat.sendRefusal.message}</Alert>}
      <PlainComposer
        busy={chat.sending}
        chips={chips}
        hint={TEXT.hint}
        images={imagesOf(typed, images)}
        label={label}
        onSend={handleSend}
        onStop={stopOf(working, store.stop)}
        placeholder={placeholderOf(typed, view.title)}
        send={TEXT.send}
        stop={TEXT.stop}
      >
        <SessionFoot view={view} />
      </PlainComposer>
    </>
  );
}
