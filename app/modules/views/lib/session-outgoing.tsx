import type { HostSessionView } from "./use-host-session.ts";
import { OutgoingLine } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = { drop: "Discard", failed: "Not sent.", retry: "Retry", sending: "Sending…" } as const;

interface SessionOutgoingProps {
  readonly view: HostSessionView;
}

function statusOf(failed: boolean): string {
  if (failed) {
    return TEXT.failed;
  }
  return TEXT.sending;
}

export function SessionOutgoing(props: SessionOutgoingProps): ReactNode {
  const { chat, store } = props.view;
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
    <OutgoingLine failed={outgoing.failed} status={statusOf(outgoing.failed)} text={outgoing.text}>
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
