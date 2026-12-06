import { useCallback, useState, useSyncExternalStore } from "react";
import type { DisplayNameDraft } from "../../composer/index.ts";

interface InPlace {
  readonly open: boolean;
  readonly onOpen: () => void;
  readonly onClose: () => void;
}

function useInPlace(draft: DisplayNameDraft): InPlace {
  const state = useSyncExternalStore(draft.subscribe, draft.snapshot);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(state.saved);
  if (state.saved !== seen) {
    setSeen(state.saved);
    setOpen(false);
  }
  const onOpen = useCallback(() => {
    setOpen(true);
  }, []);
  const onClose = useCallback(() => {
    draft.discard();
    setOpen(false);
  }, [draft]);
  return { onClose, onOpen, open };
}

export { type InPlace, useInPlace };
