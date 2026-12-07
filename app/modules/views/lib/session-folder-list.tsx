import { useCallback, useMemo } from "react";
import type { Crumb } from "./session-crumb.tsx";
import { FileRow } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { SessionCrumb } from "./session-crumb.tsx";
import type { SessionFilesState } from "./use-session-panel.ts";
import { sizeText } from "./session-file-size.ts";

const TEXT = {
  clipped: "Only the first entries are shown.",
  empty: "Nothing to show in this folder.",
  label: "Files",
  reading: "Reading the folder…",
  root: "Session folder",
} as const;

const SLASH = "/";
const NONE = 0;
const NEXT = 1;

function crumbsOf(path: string): readonly Crumb[] {
  const crumbs: Crumb[] = [{ label: TEXT.root, path: "" }];
  const parts = path.split(SLASH).filter((part) => part !== "");
  for (const [index, part] of parts.entries()) {
    crumbs.push({ label: part, path: parts.slice(NONE, index + NEXT).join(SLASH) });
  }
  return crumbs;
}

function joined(folder: string, name: string): string {
  if (folder === "") {
    return name;
  }
  return `${folder}${SLASH}${name}`;
}

type Folder = SessionFilesState["folder"];

function pathOf(folder: Folder): string {
  if (folder === null) {
    return "";
  }
  return folder.path;
}

function foldersOf(folder: Folder): ReadonlySet<string> {
  if (folder === null) {
    return new Set();
  }
  return new Set(folder.entries.filter((entry) => entry.folder).map((entry) => entry.name));
}

interface SessionFolderListProps {
  readonly folder: SessionFilesState["folder"];
  readonly onOpen: (path: string, folder: boolean) => void;
}

export function SessionFolderList(props: SessionFolderListProps): ReactNode {
  const { folder, onOpen } = props;
  const path = pathOf(folder);
  const crumbs = useMemo(() => crumbsOf(path), [path]);
  const folders = useMemo(() => foldersOf(folder), [folder]);
  const handleEntry = useCallback(
    (name: string) => {
      onOpen(joined(path, name), folders.has(name));
    },
    [folders, onOpen, path],
  );
  if (folder === null) {
    return <p className="p-[16px] text-[13px] text-muted-foreground">{TEXT.reading}</p>;
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav
        aria-label={TEXT.label}
        className="flex min-h-[36px] shrink-0 flex-wrap items-center gap-[2px] border-b px-[6px] text-[12.5px]"
      >
        {crumbs.map((crumb) => (
          <SessionCrumb crumb={crumb} key={crumb.path} onOpen={onOpen} />
        ))}
      </nav>
      <ul aria-label={TEXT.label} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-[6px]">
        {folder.entries.map((entry) => (
          <FileRow
            detail={sizeText(entry.bytes)}
            folder={entry.folder}
            key={entry.name}
            name={entry.name}
            onOpen={handleEntry}
            value={entry.name}
          />
        ))}
      </ul>
      {folder.entries.length === NONE && <p className="p-[16px] text-[13px] text-muted-foreground">{TEXT.empty}</p>}
      {folder.clipped === true && (
        <p className="px-[12px] pb-[8px] text-[12px] text-muted-foreground">{TEXT.clipped}</p>
      )}
    </div>
  );
}
