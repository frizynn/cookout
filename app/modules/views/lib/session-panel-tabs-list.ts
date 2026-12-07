import type { Action } from "../../keymap/index.ts";
import type { AgentIconName } from "../../design-system/agent-page.tsx";
import type { SessionPanelTab } from "../../layout/index.ts";

interface PanelTabShown {
  readonly id: SessionPanelTab;
  readonly label: string;
  readonly icon: AgentIconName;
  readonly action: Action;
}

const panelTabs: readonly PanelTabShown[] = [
  { action: "showSessionChanges", icon: "diff", id: "changes", label: "Changes" },
  { action: "showSessionFiles", icon: "folder", id: "files", label: "Files" },
  { action: "showSessionTerminal", icon: "terminal", id: "terminal", label: "Terminal" },
];

function tabLabel(id: SessionPanelTab | null): string {
  for (const tab of panelTabs) {
    if (tab.id === id) {
      return tab.label;
    }
  }
  return "Panel";
}

export { panelTabs, type PanelTabShown, tabLabel };
