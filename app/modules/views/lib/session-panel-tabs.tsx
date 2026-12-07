import { AgentSectionButton } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { panelTabs } from "./session-panel-tabs-list.ts";

interface SessionPanelTabsProps {
  readonly panel: SessionPanelShown;
}

export function SessionPanelTabs(props: SessionPanelTabsProps): ReactNode {
  const { panel } = props;
  const handleShow = panel.layout.showSessionTab;
  return panelTabs.map((tab) => (
    <AgentSectionButton
      icon={tab.icon}
      key={tab.id}
      label={tab.label}
      named
      onPress={handleShow}
      pressed={panel.tab === tab.id}
      value={tab.id}
    />
  ));
}
