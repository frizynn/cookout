import type { SessionPanelShown } from "./use-session-panel.ts";
import { useCallback } from "react";

function useNewShell(panel: SessionPanelShown): () => void {
  const { layout, place, store } = panel;
  return useCallback(() => {
    layout.showSessionTab("terminal");
    store.openShell(place);
  }, [layout, place, store]);
}

export { useNewShell };
