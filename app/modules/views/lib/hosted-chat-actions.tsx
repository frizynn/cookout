import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { HostedPendingCard } from "./hosted-pending-card.tsx";
import type { HostedView } from "./use-hosted.ts";
import { PlainComposer } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  hint: "Enter manda · Shift+Enter, otra línea · Privada: la ven sólo vos y el bot",
  label: (name: string) => `Escribile a ${name}`,
  send: "Mandar",
} as const;

const NONE = 0;

const NO_CHIPS: readonly string[] = [];

interface HostedChatActionsProps {
  readonly view: HostedView;
  readonly chat: HostSessionView;
}

export function HostedChatActions(props: HostedChatActionsProps): ReactNode {
  const { chat, view } = props;
  const { store } = chat;
  const handleSend = useCallback(
    (text: string) => {
      store.send(text, false);
    },
    [store],
  );
  return (
    <>
      {view.pending.map((pending) => (
        <HostedPendingCard key={pending.ref} pending={pending} view={view} />
      ))}
      {view.pending.length > NONE && view.state.changeRefusal !== null && (
        <Alert>{view.state.changeRefusal.message}</Alert>
      )}
      <PlainComposer
        chips={NO_CHIPS}
        busy={chat.chat.sending}
        hint={TEXT.hint}
        label={TEXT.label(view.title)}
        onSend={handleSend}
        placeholder={TEXT.label(view.title)}
        send={TEXT.send}
      />
    </>
  );
}
