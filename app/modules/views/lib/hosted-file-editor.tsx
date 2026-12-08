import type { HostedFile, HostedView } from "./use-hosted.ts";
import { LiveForm, PanelBack } from "../../design-system/agent-page.tsx";
import { HostedConflictNotice } from "./hosted-conflict.tsx";
import { HostedFileDelete } from "./hosted-file-delete.tsx";
import { HostedFileFields } from "./hosted-file-fields.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  back: "Memoria",
  edit: (name: string) => `Editar ${name}`,
  label: "Archivo nuevo de memoria",
  new: "Archivo nuevo",
  save: "Guardar",
} as const;

interface HostedFileEditorProps {
  readonly view: HostedView;
}

function sharedOf(view: HostedView, name: string): boolean {
  if (view.memory === null) {
    return false;
  }
  return view.memory.files.some((file) => file.name === name && file.shared);
}

function ownOf(view: HostedView, name: string): boolean {
  if (view.memory === null) {
    return false;
  }
  return view.memory.files.some((file) => file.name === name);
}

function memoryFileOf(view: HostedView): HostedFile | null {
  const { file } = view.state;
  if (file === null) {
    return null;
  }
  if (file.of !== "memory") {
    return null;
  }
  return file;
}

function nameOf(file: HostedFile | null): string {
  if (file === null) {
    return "";
  }
  return file.name;
}

function labelOf(file: HostedFile | null): string {
  if (file === null) {
    return TEXT.label;
  }
  return TEXT.edit(file.name);
}

export function HostedFileEditor(props: HostedFileEditorProps): ReactNode {
  const { view } = props;
  const { store } = view;
  const file = memoryFileOf(view);
  const name = nameOf(file);
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      const { name: target = "", ...fields } = values;
      store.change({ action: "memory-write", fields, target });
    },
    [store],
  );
  const handleBack = store.closeFile;
  return (
    <div className="flex flex-1 flex-col gap-[8px] motion-safe:animate-push-in">
      <PanelBack back={TEXT.back} onBack={handleBack} title={name || TEXT.new}>
        {ownOf(view, name) && <HostedFileDelete name={name} view={view} />}
      </PanelBack>
      <LiveForm
        busy={view.state.busy}
        fresh={file === null}
        label={labelOf(file)}
        onSubmit={handleSubmit}
        submit={TEXT.save}
      >
        <HostedConflictNotice view={view} />
        <HostedFileFields file={file} shared={sharedOf(view, name)} />
      </LiveForm>
    </div>
  );
}
