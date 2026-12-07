import { HostedFileEditor } from "./hosted-file-editor.tsx";
import type { HostedMemory } from "../../agent-sessions/hosted-agents.ts";
import { HostedMemoryRow } from "./hosted-memory-row.tsx";
import { HostedNewButton } from "./hosted-new-button.tsx";
import type { HostedView } from "./use-hosted.ts";
import { PanelGroup } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = {
  add: "Archivo nuevo",
  common: "Compartido por todos los bots",
  mine: "Sus archivos",
  none: "Nada todavía.",
} as const;
const NONE = 0;

function editorKey(view: HostedView): string {
  const { changed, file } = view.state;
  if (file === null) {
    return String(changed);
  }
  return `${String(changed)}-${file.name}-${file.version}`;
}

interface HostedMemoryListsProps {
  readonly view: HostedView;
  readonly memory: HostedMemory;
}

export function HostedMemoryLists(props: HostedMemoryListsProps): ReactNode {
  const { memory, view } = props;
  return (
    <>
      <HostedNewButton form="file" label={TEXT.add} view={view} />
      <PanelGroup label={TEXT.mine}>
        {memory.files.length === NONE && <p className="px-[8px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {memory.files.map((file) => (
          <HostedMemoryRow file={file} key={file.name} view={view} />
        ))}
      </PanelGroup>
      {memory.common.length > NONE && (
        <PanelGroup label={TEXT.common}>
          {memory.common.map((file) => (
            <HostedMemoryRow common={file.from} file={file} key={`${file.from}/${file.name}`} view={view} />
          ))}
        </PanelGroup>
      )}
      {(view.state.file !== null || view.state.drafting === "file") && (
        <HostedFileEditor key={editorKey(view)} view={view} />
      )}
    </>
  );
}
