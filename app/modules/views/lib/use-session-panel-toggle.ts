import { useCallback, useContext } from "react";
import { LandingContext } from "../../landing/index.ts";
import type { Layout } from "../../layout/index.ts";

const PANEL_TOGGLE = "Show or hide the side panel";
const NONE = 0;

function shownToggle(): HTMLElement | null {
  for (const button of globalThis.document.querySelectorAll<HTMLElement>(`button[aria-label="${PANEL_TOGGLE}"]`)) {
    if (button.getClientRects().length > NONE) {
      return button;
    }
  }
  return null;
}

function useSessionPanelToggle(layout: Layout): () => void {
  const { watch } = useContext(LandingContext);
  const { toggleSessionPanel } = layout;
  return useCallback(() => {
    watch(shownToggle);
    toggleSessionPanel();
  }, [toggleSessionPanel, watch]);
}

export { PANEL_TOGGLE, useSessionPanelToggle };
