import type { TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import { editedTrigger, savedUrl } from "../../composer/index.ts";
import { useCallback, useState, useSyncExternalStore } from "react";

interface TriggerOpen {
  readonly state: TriggerSnapshot;
  readonly shown: boolean;
  readonly onToggle: () => void;
}

function useTriggerOpen(settings: TriggerSettings): TriggerOpen {
  const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
  const saved = savedUrl(state.loaded);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(saved);
  if (saved !== seen) {
    setSeen(saved);
    setOpen(false);
  }
  const onToggle = useCallback(() => {
    setOpen((before) => !before);
  }, []);
  return { onToggle, shown: open || editedTrigger(state), state };
}

export { useTriggerOpen };
