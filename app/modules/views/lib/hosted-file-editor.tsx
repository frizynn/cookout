import { FormArea, FormLine, FormToggle, OpenForm } from "../../design-system/layout.tsx";
import type { HostedFile, HostedView } from "./use-hosted.ts";
import { HostedConflictNotice } from "./hosted-conflict.tsx";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  close: "Cerrar el archivo",
  edit: (name: string) => `Editar ${name}`,
  label: "Archivo nuevo de memoria",
  name: "Nombre del archivo, como clientes.md",
  save: "Guardar",
  shared: "Todos los bots lo leen",
  sharedHint: "Va a la memoria que todos los bots leen al empezar cada corrida.",
  text: "Qué dice (Markdown)",
} as const;

const ROWS = 10;

interface HostedFileEditorProps {
  readonly view: HostedView;
}

function sharedOf(view: HostedView, name: string): boolean {
  if (view.memory === null) {
    return false;
  }
  return view.memory.files.some((file) => file.name === name && file.shared);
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

export function HostedFileEditor(props: HostedFileEditorProps): ReactNode {
  const { view } = props;
  const { store } = view;
  const file = memoryFileOf(view);
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      const { name = "", ...fields } = values;
      store.change({ action: "memory-write", fields, target: name });
    },
    [store],
  );
  const handleClose = store.closeFile;
  if (file === null) {
    return (
      <OpenForm busy={view.state.busy} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.save}>
        <FormLine label={TEXT.name} name="name" required value="" />
        <FormArea label={TEXT.text} mono name="text" rows={ROWS} value="" />
        <FormToggle hint={TEXT.sharedHint} label={TEXT.shared} name="shared" on={false} />
      </OpenForm>
    );
  }
  return (
    <OpenForm busy={view.state.busy} label={TEXT.edit(file.name)} onSubmit={handleSubmit} submit={TEXT.save}>
      <div className="flex justify-end">
        <IconActionButton icon="dismiss" label={TEXT.close} onClick={handleClose} />
      </div>
      <HostedConflictNotice view={view} />
      <input name="name" type="hidden" value={file.name} />
      <input name="version" type="hidden" value={file.version} />
      <FormArea label={TEXT.edit(file.name)} mono name="text" rows={ROWS} value={file.text} />
      <FormToggle hint={TEXT.sharedHint} label={TEXT.shared} name="shared" on={sharedOf(view, file.name)} />
    </OpenForm>
  );
}
