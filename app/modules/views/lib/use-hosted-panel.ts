import type { HostedPanelLayout, Layout } from "../../layout/index.ts";
import { LandingContext, dropFocus } from "../../landing/index.ts";
import { useCallback, useContext, useSyncExternalStore } from "react";
import { CARD_BUTTON } from "./hosted-sections.ts";

interface HostedPanelShown extends HostedPanelLayout {
  readonly show: (section: string) => void;
  readonly close: () => void;
}

const SHOWN_TAB = "[data-panel-head] [aria-pressed=true]";
const OPENER = `button[aria-label="${CARD_BUTTON}"]`;

function landingOf(panel: HostedPanelLayout, section: string): string {
  if (panel.open && panel.section === section) {
    return OPENER;
  }
  return SHOWN_TAB;
}

function useHostedPanel(layout: Layout): HostedPanelShown {
  const panel = useSyncExternalStore(layout.subscribe, () => layout.snapshot().hostedPanel);
  const { watch } = useContext(LandingContext);
  const { closeHostedPanel, showHostedSection } = layout;
  const show = useCallback(
    (section: string) => {
      if (!panel.open) {
        dropFocus();
      }
      watch(landingOf(panel, section));
      showHostedSection(section);
    },
    [panel, showHostedSection, watch],
  );
  const close = useCallback(() => {
    watch(OPENER);
    closeHostedPanel();
  }, [closeHostedPanel, watch]);
  return { ...panel, close, show };
}

export { type HostedPanelShown, useHostedPanel };
