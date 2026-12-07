import { ConfirmBar, PlainComposer, PromptCard } from "../../design-system/layout.tsx";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";
import { useSessionChips } from "./use-session-chips.ts";

const TEXT = {
  cancel: "Cancel",
  confirm: "Send anyway",
  hint: "Enter sends · it reaches the session's terminal signed with your name",
  label: (name: string) => `Write to ${name}`,
  prompt: "The session is waiting on this",
  send: "Send",
  working: "It's in the middle of something. Send it anyway?",
} as const;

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
  const chips = useSessionChips(chat.settings);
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
      <PlainComposer
        busy={chat.sending}
        chips={chips}
        hint={TEXT.hint}
        label={TEXT.label(view.title)}
        onSend={handleSend}
        placeholder={TEXT.label(view.title)}
        send={TEXT.send}
      />
    </>
  );
}
