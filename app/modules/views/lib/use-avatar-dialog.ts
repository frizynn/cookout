import { useCallback, useState, useSyncExternalStore } from "react";
import type { AvatarChoice } from "../../composer/index.ts";

interface AvatarDialog {
  readonly open: boolean;
  readonly onOpen: () => void;
  readonly onClose: () => void;
}

function useAvatarDialog(choice: AvatarChoice): AvatarDialog {
  const { status } = useSyncExternalStore(choice.subscribe, choice.snapshot);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(status);
  if (status !== seen) {
    setSeen(status);
    setOpen(open && !(seen === "saving" && status === "empty"));
  }
  const onOpen = useCallback(() => {
    setOpen(true);
  }, []);
  const onClose = useCallback(() => {
    choice.cancel();
    setOpen(false);
  }, [choice]);
  return { onClose, onOpen, open };
}

export { type AvatarDialog, useAvatarDialog };
