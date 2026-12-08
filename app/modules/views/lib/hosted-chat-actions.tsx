import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { HostedPendingCard } from "./hosted-pending-card.tsx";
import type { HostedView } from "./use-hosted.ts";
import { PlainComposer } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";
import { useComposerImages } from "./use-composer-images.ts";

const TEXT = {
  hint: "Enter sends · Shift+Enter, new line · Private: only you and the bot see it",
  label: (name: string) => `Message ${name}`,
  send: "Send",
  stop: "Stop",
} as const;

const IMAGES = {
  attach: "Attach images",
  label: "Images to send",
  removeLabel: (name: string) => `Remove ${name}`,
} as const;

const NONE = 0;

const NO_CHIPS: readonly string[] = [];

function stopOf(working: boolean, stop: () => void): (() => void) | null {
  if (!working) {
    return null;
  }
  return stop;
}

interface HostedChatActionsProps {
  readonly view: HostedView;
  readonly chat: HostSessionView;
}

export function HostedChatActions(props: HostedChatActionsProps): ReactNode {
  const { chat, view } = props;
  const { store } = chat;
  const label = TEXT.label(view.title);
  const place = `${chat.place.host}/${chat.place.session}`;
  const { images, take } = useComposerImages({ form: label, place, text: IMAGES });
  const handleSend = useCallback(
    (text: string) => {
      store.send(text, false, take());
    },
    [store, take],
  );
  return (
    <>
      {view.pending.map((pending) => (
        <HostedPendingCard key={pending.ref} pending={pending} view={view} />
      ))}
      {view.pending.length > NONE && view.state.changeRefusal !== null && (
        <Alert>{view.state.changeRefusal.message}</Alert>
      )}
      {chat.chat.outgoing === null && chat.chat.sendRefusal !== null && <Alert>{chat.chat.sendRefusal.message}</Alert>}
      <PlainComposer
        chips={NO_CHIPS}
        busy={chat.chat.sending}
        hint={TEXT.hint}
        images={images}
        label={label}
        onSend={handleSend}
        onStop={stopOf(chat.working, store.stop)}
        placeholder={TEXT.label(view.title)}
        send={TEXT.send}
        stop={TEXT.stop}
      />
    </>
  );
}
