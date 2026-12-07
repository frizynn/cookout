import { PanelEmpty, PanelEmptyRow } from "../../design-system/agent-page.tsx";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { panelTabs } from "./session-panel-tabs-list.ts";

const TEXT = { label: "What the panel can show" } as const;

interface SessionPanelEmptyProps {
  readonly panel: SessionPanelShown;
  readonly keymap: Keymap;
}

export function SessionPanelEmpty(props: SessionPanelEmptyProps): ReactNode {
  const { keymap, panel } = props;
  const handleShow = panel.layout.showSessionTab;
  return (
    <PanelEmpty label={TEXT.label}>
      {panelTabs.map((tab) => (
        <PanelEmptyRow
          icon={tab.icon}
          key={tab.id}
          keys={keymap.shortcutOf(tab.action).label}
          label={tab.label}
          onPress={handleShow}
          value={tab.id}
        />
      ))}
    </PanelEmpty>
  );
}
