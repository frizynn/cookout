import type { SessionDragShown } from "./use-session-drag.ts";

interface SessionMarking {
  readonly shown: SessionDragShown;
  readonly key: string;
  readonly kind: "group" | "session";
}

function draggedIs(dragged: SessionDragShown["dragged"], kind: SessionMarking["kind"]): boolean {
  if (dragged === null) {
    return false;
  }
  return dragged.kind === kind;
}

function sessionDropMark({ key, kind, shown }: SessionMarking): string {
  const { dragged, over } = shown;
  if (over === null || !draggedIs(dragged, kind) || over.key !== key) {
    return "";
  }
  if (over.after) {
    return "shadow-[inset_0_-2px_0_0_var(--color-link)]";
  }
  return "shadow-[inset_0_2px_0_0_var(--color-link)]";
}

export { sessionDropMark };
