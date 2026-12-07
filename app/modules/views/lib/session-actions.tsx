import { ConfirmBar, PlainComposer } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionPrompt } from "../../agent-sessions/host-session-asks.ts";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionFoot } from "./session-foot.tsx";
import { SessionNotes } from "./session-notes.tsx";
import { SessionPrompt } from "./session-prompt.tsx";
import { useCallback } from "react";
import { useSessionChips } from "./use-session-chips.ts";

const TEXT = {
  cancel: "Cancel",
  confirm: "Send anyway",
  hint: "Enter sends · it reaches the session's terminal signed with your name",
  label: (name: string) => `Write to ${name}`,
  send: "Send",
  stop: "Stop",
  typed: "Write what it should do instead",
  working: "It's in the middle of something. Send it anyway?",
} as const;

interface Typed {
  readonly choice: string;
  readonly prompt: string;
}

function typedOf(waiting: HostSessionPrompt | null): Typed | null {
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
  const handleSend = useCallback(
    (text: string) => {
      if (typed !== null) {
        store.answer({ choice: typed.choice, kind: "answer", prompt: typed.prompt, text });
        return;
      }
      store.send(text, working);
    },
    [store, typed, working],
  );
  const handleConfirm = useCallback(() => {
    store.send(chat.pending ?? "", working);
  }, [chat.pending, store, working]);
  const handleCancel = store.cancel;
  const chips = useSessionChips(chat.settings);
  return (
    <>
      <SessionNotes view={view} />
      {chat.waiting !== null && <SessionPrompt prompt={chat.waiting} view={view} />}
      {chat.pending !== null && (
        <ConfirmBar
          cancel={TEXT.cancel}
          confirm={TEXT.confirm}
          detail={chat.pending}
          onCancel={handleCancel}
          onConfirm={handleConfirm}
          question={TEXT.working}
        />
      )}
      {chat.sendRefusal !== null && <Alert>{chat.sendRefusal.message}</Alert>}
      <PlainComposer
        busy={chat.sending}
        chips={chips}
        hint={TEXT.hint}
        label={TEXT.label(view.title)}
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
