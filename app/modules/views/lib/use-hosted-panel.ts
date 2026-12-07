import type { HostedPanelLayout, Layout } from "../../layout/index.ts";
import { useSyncExternalStore } from "react";

interface HostedPanelShown extends HostedPanelLayout {
  readonly show: (section: string) => void;
  readonly close: () => void;
}

function useHostedPanel(layout: Layout): HostedPanelShown {
  const panel = useSyncExternalStore(layout.subscribe, () => layout.snapshot().hostedPanel);
  return { ...panel, close: layout.closeHostedPanel, show: layout.showHostedSection };
}

export { type HostedPanelShown, useHostedPanel };
