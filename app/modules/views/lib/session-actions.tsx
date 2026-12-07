import { ConfirmBar, PlainComposer, PromptCard } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionOpen } from "./session-open.tsx";
import { SessionRegister } from "./session-register.tsx";
import { useCallback } from "react";

const TEXT = {
  cancel: "Cancel",
  confirm: "Send anyway",
  hint: "Enter sends · it reaches the session's terminal signed with your name",
  label: (name: string) => `Write to ${name}`,
  prompt: "The session is waiting on this",
  send: "Send",
  working: "It's in the middle of something. Send it anyway?",
} as const;

function unlinked(view: HostSessionView): boolean {
  return view.listed !== null && typeof view.listed.agent !== "string";
}

interface SessionActionsProps {
  readonly view: HostSessionView;
}

export function SessionActions(props: SessionActionsProps): ReactNode {
  const { view } = props;
  const { chat, store, working } = view;
  const handleSend = useCallback(
    (text: string) => {
      store.send(text, working);
    },
    [store, working],
  );
  const handleConfirm = useCallback(() => {
    store.send(chat.pending ?? "", working);
  }, [chat.pending, store, working]);
  const handleCancel = store.cancel;
  const handleChoose = store.answer;
  return (
    <>
      {chat.waiting !== null && (
        <PromptCard
          choices={chat.waiting.choices}
          label={TEXT.prompt}
          onChoose={handleChoose}
          question={chat.waiting.question}
        />
      )}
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
      {unlinked(view) && <SessionRegister view={view} />}
      <SessionOpen view={view} />
      <PlainComposer
        busy={chat.sending}
        hint={TEXT.hint}
        label={TEXT.label(view.title)}
        onSend={handleSend}
        placeholder={TEXT.label(view.title)}
        send={TEXT.send}
      />
    </>
  );
}
