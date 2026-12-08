import type { HostSessionView } from "./use-host-session.ts";
import { OutgoingLine } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  drop: "Descartar",
  failed: "No se mandó.",
  refused: (why: string) => `No se mandó: ${why}`,
  retry: "Reintentar",
  sending: "Enviando…",
} as const;

interface HostedOutgoingProps {
  readonly chat: HostSessionView;
}

function statusOf(chat: HostSessionView["chat"]): string {
  if (chat.outgoing === null || !chat.outgoing.failed) {
    return TEXT.sending;
  }
  if (chat.sendRefusal === null) {
    return TEXT.failed;
  }
  return TEXT.refused(chat.sendRefusal.message);
}

export function HostedOutgoing(props: HostedOutgoingProps): ReactNode {
  const { chat, store } = props.chat;
  const { outgoing } = chat;
  const handleRetry = useCallback(() => {
    store.retry(false);
  }, [store]);
  const handleDrop = useCallback(() => {
    store.retry(true);
  }, [store]);
  if (outgoing === null) {
    return null;
  }
  return (
    <OutgoingLine failed={outgoing.failed} status={statusOf(chat)} text={outgoing.text}>
      {outgoing.failed && (
        <button className="font-medium underline" onClick={handleRetry} type="button">
          {TEXT.retry}
        </button>
      )}
      {outgoing.failed && (
        <button className="text-muted-foreground underline" onClick={handleDrop} type="button">
          {TEXT.drop}
        </button>
      )}
    </OutgoingLine>
  );
}
