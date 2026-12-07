import { Alert } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import type { SessionFilesState } from "./use-session-panel.ts";

const TEXT = { opening: "Opening a terminal…" } as const;

interface SessionShellNotesProps {
  readonly files: SessionFilesState;
}

export function SessionShellNotes(props: SessionShellNotesProps): ReactNode {
  const { files } = props;
  return (
    <>
      {files.refusal !== null && <Alert>{files.refusal.message}</Alert>}
      {files.reading === "shell" && (
        <p className="px-[12px] py-[8px] text-[13px] text-muted-foreground">{TEXT.opening}</p>
      )}
    </>
  );
}
