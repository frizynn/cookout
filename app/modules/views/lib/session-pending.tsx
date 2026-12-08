import { ConfirmBar } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  cancel: "Cancel",
  confirm: "Send anyway",
  images: (count: number) => `${String(count)} image(s)`,
  working: "It's in the middle of something. Send it anyway?",
} as const;

const NONE = 0;

function detailOf(text: string, images: number): string {
  if (images === NONE) {
    return text;
  }
  return [text, TEXT.images(images)].filter((part) => part !== "").join(" · ");
}

interface SessionPendingProps {
  readonly view: HostSessionView;
  readonly pending: string;
}

export function SessionPending(props: SessionPendingProps): ReactNode {
  const { pending, view } = props;
  const { chat, store, working } = view;
  const handleConfirm = useCallback(() => {
    store.send(pending, working, chat.pendingImages);
  }, [chat.pendingImages, pending, store, working]);
  const handleCancel = store.cancel;
  return (
    <ConfirmBar
      cancel={TEXT.cancel}
      confirm={TEXT.confirm}
      detail={detailOf(pending, chat.pendingImages.length)}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      question={TEXT.working}
    />
  );
}
