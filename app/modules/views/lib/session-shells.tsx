import { PanelEmpty, PanelEmptyRow } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { SessionShell } from "./session-shell.tsx";
import { SessionShellNotes } from "./session-shell-notes.tsx";
import { SessionShellTabs } from "./session-shell-tabs.tsx";
import { useCallback } from "react";

const TEXT = {
  none: "No terminal open here yet",
  open: "New terminal in this folder",
  opening: "Opening a terminal…",
} as const;

const NONE = 0;

interface SessionShellsProps {
  readonly panel: SessionPanelShown;
}

export function SessionShells(props: SessionShellsProps): ReactNode {
  const { files, place, store } = props.panel;
  const handleOpen = useCallback(() => {
    store.openShell(place);
  }, [place, store]);
  const handleShow = useCallback(
    (shell: string) => {
      store.showShell(place, shell);
    },
    [place, store],
  );
  const handleClose = useCallback(
    (shell: string) => {
      store.closeShell(place, shell);
    },
    [place, store],
  );
  const { shell } = files;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {files.shells.length > NONE && (
        <SessionShellTabs onClose={handleClose} onShow={handleShow} shell={shell} shells={files.shells} />
      )}
      <SessionShellNotes files={files} />
      {shell !== null && <SessionShell host={place.host} key={shell} shell={shell} />}
      {shell === null && (
        <PanelEmpty label={TEXT.none}>
          <PanelEmptyRow icon="plus" keys="" label={TEXT.open} onPress={handleOpen} value="shell" />
        </PanelEmpty>
      )}
    </div>
  );
}
