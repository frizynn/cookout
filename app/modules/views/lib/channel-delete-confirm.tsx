import { CHANNEL_DELETE_TEXT, refusalWords } from "./channel-delete-words.ts";
import { ConfirmDialog } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { channelDeleting } from "../../board/index.ts";
import { useBoardStore } from "./use-board.ts";
import { useSyncExternalStore } from "react";

export function ChannelDeleteConfirm(): ReactNode {
  const store = useBoardStore();
  const deleting = useSyncExternalStore(store.subscribe, () => channelDeleting(store.snapshot()));
  const handleCancel = store.calls.cancelDeleteChannel;
  const handleConfirm = store.calls.deleteChannel;
  return (
    deleting.asked !== null && (
      <ConfirmDialog
        body={CHANNEL_DELETE_TEXT.body}
        confirm={CHANNEL_DELETE_TEXT.confirm}
        destructive
        error={refusalWords(deleting)}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
        open
        pending={deleting.pending}
        returnTo={null}
        title={`Delete #${deleting.asked}?`}
      />
    )
  );
}
