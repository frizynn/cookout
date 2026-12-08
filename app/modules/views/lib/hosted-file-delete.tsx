import type { HostedView } from "./use-hosted.ts";
import { PanelButton } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  delete: "Borrar el archivo",
  question: (name: string) => `¿Borrar ${name} de su memoria?`,
} as const;

const EMPTY = {} as const;

interface HostedFileDeleteProps {
  readonly view: HostedView;
  readonly name: string;
}

export function HostedFileDelete(props: HostedFileDeleteProps): ReactNode {
  const { name, view } = props;
  const { store } = view;
  const handleDelete = useCallback(() => {
    store.confirm({ change: { action: "memory-delete", fields: EMPTY, target: name }, question: TEXT.question(name) });
  }, [name, store]);
  return <PanelButton iconOnly icon="trash" label={TEXT.delete} onClick={handleDelete} tone="quiet" />;
}
