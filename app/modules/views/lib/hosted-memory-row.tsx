import { ListRow, PanelButton } from "../../design-system/agent-page.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  delete: "Borrar el archivo",
  open: (name: string) => `Abrir ${name}`,
  question: (name: string) => `¿Borrar ${name} de su memoria?`,
} as const;

const EMPTY = {} as const;

function iconOf(shared: boolean): "users" | "file" {
  if (shared) {
    return "users";
  }
  return "file";
}

interface HostedMemoryRowProps {
  readonly view: HostedView;
  readonly name: string;
  readonly title: string;
  readonly detail: string;
  readonly shared: boolean;
  readonly own: boolean;
}

export function HostedMemoryRow(props: HostedMemoryRowProps): ReactNode {
  const { name, view } = props;
  const { store } = view;
  const handleOpen = useCallback(
    (target: string) => {
      store.read("memory", target);
    },
    [store],
  );
  const handleDelete = useCallback(() => {
    store.confirm({ change: { action: "memory-delete", fields: EMPTY, target: name }, question: TEXT.question(name) });
  }, [name, store]);
  return (
    <ListRow
      detail={props.detail}
      icon={iconOf(props.shared)}
      label={TEXT.open(name)}
      onOpen={handleOpen}
      title={props.title}
      value={name}
    >
      {props.own && <PanelButton iconOnly icon="trash" label={TEXT.delete} onClick={handleDelete} tone="quiet" />}
    </ListRow>
  );
}
