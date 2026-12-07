import { PanelEmpty, PanelEmptyMenuRow, PanelEmptyRow } from "../../design-system/agent-page.tsx";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { SessionBesideList } from "./session-beside-list.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import type { SessionRoute } from "../../paths/index.ts";
import { useNewShell } from "./use-new-shell.ts";

const TEXT = {
  files: "Files",
  label: "What the panel can show",
  split: "Split with a session",
  terminal: "New terminal",
} as const;

interface SessionPanelEmptyProps {
  readonly panel: SessionPanelShown;
  readonly keymap: Keymap;
  readonly route: SessionRoute;
}

export function SessionPanelEmpty(props: SessionPanelEmptyProps): ReactNode {
  const { panel } = props;
  const { layout } = panel;
  const handleShow = layout.showSessionTab;
  const handleTerminal = useNewShell(panel);
  return (
    <PanelEmpty label={TEXT.label}>
      <PanelEmptyRow
        icon="folder"
        keys={props.keymap.shortcutOf("showSessionFiles").label}
        label={TEXT.files}
        onPress={handleShow}
        value="files"
      />
      <PanelEmptyRow icon="terminal" keys="" label={TEXT.terminal} onPress={handleTerminal} value="shell" />
      <PanelEmptyMenuRow icon="columns" label={TEXT.split}>
        <SessionBesideList layout={layout} route={props.route} />
      </PanelEmptyMenuRow>
    </PanelEmpty>
  );
}
