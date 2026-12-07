import { useCallback, useSyncExternalStore } from "react";
import { ConfirmBar } from "../../design-system/layout.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { createTidier } from "./sidebar-tidy.ts";
import { useBoardStore } from "./use-board.ts";

const TEXT = {
  cancel: "Cancelar",
  deactivate: "Desactivar",
  deactivateDetail:
    "No puede entrar ni publicar hasta que alguien lo reactive en People & agents. Sus mensajes quedan.",
  delete: "Borrar",
  deleteDetail: "No se puede deshacer: se borra la identidad y deja de aparecer en el tablero.",
  question: (verb: string, name: string) => `¿${verb} ${name}?`,
} as const;

interface SidebarTidyConfirmProps {
  readonly layout: Layout;
  readonly idle: readonly SidebarAgent[];
}

const tidy = createTidier();

function wordsOf(action: "deactivate" | "delete"): { readonly verb: string; readonly detail: string } {
  if (action === "delete") {
    return { detail: TEXT.deleteDetail, verb: TEXT.delete };
  }
  return { detail: TEXT.deactivateDetail, verb: TEXT.deactivate };
}

export function SidebarTidyConfirm(props: SidebarTidyConfirmProps): ReactNode {
  const { layout } = props;
  const board = useBoardStore();
  const { tidying } = useSyncExternalStore(layout.subscribe, () => layout.snapshot().hostedPanel);
  const handleCancel = useCallback(() => {
    layout.askTidy(null);
  }, [layout]);
  const { idle } = props;
  const handleConfirm = useCallback(() => {
    const agent = idle.find((shown) => tidying !== null && shown.name === tidying.name) ?? null;
    if (agent !== null && tidying !== null) {
      tidy({ action: tidying.action, calls: board.identityCalls, done: layout.askTidy, name: agent.name });
    }
  }, [board.identityCalls, idle, layout.askTidy, tidying]);
  if (tidying === null) {
    return null;
  }
  const words = wordsOf(tidying.action);
  return (
    <ConfirmBar
      cancel={TEXT.cancel}
      confirm={words.verb}
      detail={words.detail}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      question={TEXT.question(words.verb, tidying.name)}
    />
  );
}
