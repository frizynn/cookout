import { LandingContext, dropFocus } from "../../landing/index.ts";
import { useCallback, useContext } from "react";
import type { Layout } from "../../layout/index.ts";

const PANEL_TOGGLE = "Show or hide the side panel";
const NONE = 0;

function shownToggle(open: boolean): HTMLElement | null {
  const selector = `button[aria-label="${PANEL_TOGGLE}"][aria-pressed="${String(open)}"]`;
  for (const button of globalThis.document.querySelectorAll<HTMLElement>(selector)) {
    if (button.getClientRects().length > NONE) {
      return button;
    }
  }
  return null;
}

function useSessionPanelToggle(layout: Layout): () => void {
  const { watch } = useContext(LandingContext);
  const { snapshot, toggleSessionPanel } = layout;
  return useCallback(() => {
    const open = !snapshot().sessionPanel.open;
    dropFocus();
    watch(() => shownToggle(open));
    toggleSessionPanel();
  }, [snapshot, toggleSessionPanel, watch]);
}

export { PANEL_TOGGLE, useSessionPanelToggle };
