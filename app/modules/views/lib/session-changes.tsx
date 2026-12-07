import { Alert } from "../../design-system/content.tsx";
import { DiffFile } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { SessionChangesHead } from "./session-changes-head.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { useCallback } from "react";
import { usePanelRead } from "./use-panel-read.ts";

const ONE = 1;
const NONE = 0;

function filesWord(count: number): string {
  if (count === ONE) {
    return "file";
  }
  return "files";
}

type Changes = SessionPanelShown["files"]["changes"];

function shownOf(changes: Changes): NonNullable<Changes>["files"] {
  if (changes === null) {
    return [];
  }
  return changes.files;
}

const TEXT = {
  clipped: "Some files were left out for size.",
  empty: "No changes against the last commit.",
  noRepo: "This folder isn't a git repository, so there are no changes to show.",
  reading: "Reading the changes…",
  summary: (files: number, added: number, removed: number) =>
    `${String(files)} ${filesWord(files)} · +${String(added)} −${String(removed)}`,
} as const;

interface SessionChangesProps {
  readonly panel: SessionPanelShown;
}

function totals(files: readonly { readonly added: number; readonly removed: number }[]): readonly [number, number] {
  let added = 0;
  let removed = 0;
  for (const file of files) {
    added += file.added;
    removed += file.removed;
  }
  return [added, removed];
}

function statusOf(files: SessionPanelShown["files"], shown: NonNullable<Changes>["files"]): string {
  if (files.reading === "changes") {
    return TEXT.reading;
  }
  if (shown.length === NONE) {
    return "";
  }
  const [added, removed] = totals(shown);
  return TEXT.summary(shown.length, added, removed);
}

function isClipped(changes: Changes): boolean {
  if (changes === null) {
    return false;
  }
  return changes.clipped === true;
}

function noteOf(changes: Changes): string | null {
  if (changes === null) {
    return null;
  }
  if (!changes.repo) {
    return TEXT.noRepo;
  }
  if (changes.files.length === NONE) {
    return TEXT.empty;
  }
  return null;
}

export function SessionChanges(props: SessionChangesProps): ReactNode {
  const { files, place, store } = props.panel;
  const { changes } = files;
  const handleRefresh = useCallback(() => {
    store.changes(place);
  }, [place, store]);
  usePanelRead(handleRefresh);
  const shown = shownOf(changes);
  const note = noteOf(changes);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[10px] overflow-y-auto overscroll-contain p-[10px]">
      <SessionChangesHead onRefresh={handleRefresh} status={statusOf(files, shown)} />
      {files.refusal !== null && <Alert>{files.refusal.message}</Alert>}
      {note !== null && <p className="py-[24px] text-center text-[13px] text-muted-foreground">{note}</p>}
      {isClipped(changes) && <p className="text-[12px] text-muted-foreground">{TEXT.clipped}</p>}
      {shown.map((file) => (
        <DiffFile
          added={file.added}
          key={file.path}
          patch={file.patch}
          path={file.path}
          removed={file.removed}
          status={file.status}
        />
      ))}
    </div>
  );
}
