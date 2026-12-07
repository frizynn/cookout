import { Alert } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { SessionFileText } from "./session-file-text.tsx";
import { SessionFolderList } from "./session-folder-list.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { useCallback } from "react";
import { usePanelRead } from "./use-panel-read.ts";

const ROOT = "";

interface SessionFilesProps {
  readonly panel: SessionPanelShown;
}

export function SessionFiles(props: SessionFilesProps): ReactNode {
  const { panel } = props;
  const { files, place, store } = panel;
  const unread = files.folder === null;
  const handleRead = useCallback(() => {
    if (unread) {
      store.folder(place, ROOT);
    }
  }, [place, store, unread]);
  usePanelRead(handleRead);
  const handleOpen = useCallback(
    (path: string, folder: boolean) => {
      if (folder) {
        store.folder(place, path);
        return;
      }
      store.file(place, path);
    },
    [place, store],
  );
  const handleBack = useCallback(() => {
    store.closeFile(place);
  }, [place, store]);
  const shown = files.file;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {files.refusal !== null && <Alert>{files.refusal.message}</Alert>}
      {shown !== null && <SessionFileText file={shown} onBack={handleBack} />}
      {shown === null && <SessionFolderList folder={files.folder} onOpen={handleOpen} />}
    </div>
  );
}
