import type { AgentKeys, AgentKeysSnapshot } from "../../composer/index.ts";
import { useCallback, useState, useSyncExternalStore } from "react";

interface Opened {
  readonly made: AgentKeysSnapshot["made"];
}

interface NewKey {
  readonly shown: boolean;
  readonly onToggle: () => void;
  readonly onCancel: () => void;
}

function useNewKey(keys: AgentKeys): NewKey {
  const state = useSyncExternalStore(keys.subscribe, keys.snapshot);
  const [opened, setOpened] = useState<Opened | null>(null);
  const stale = opened !== null && opened.made !== state.made;
  if (stale) {
    setOpened(null);
  }
  const onCancel = useCallback(() => {
    keys.editName("");
    keys.editExpiry("");
    setOpened(null);
  }, [keys]);
  const onToggle = useCallback(() => {
    if (opened !== null) {
      onCancel();
      return;
    }
    setOpened({ made: keys.snapshot().made });
  }, [keys, onCancel, opened]);
  return { onCancel, onToggle, shown: opened !== null && !stale };
}

export { useNewKey };
