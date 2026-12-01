import type { DragShown } from "./channel-drop.ts";

interface Marking {
  readonly shown: DragShown;
  readonly key: string;
}

interface LineMarking extends Marking {
  readonly kind: "channel" | "folder";
}

function draggedKind({ dragged }: DragShown): string {
  if (dragged === null) {
    return "";
  }
  return dragged.kind;
}

function dropMark({ key, kind, shown }: LineMarking): string {
  const { over } = shown;
  if (over === null || over.key !== key || draggedKind(shown) !== kind) {
    return "";
  }
  if (over.after) {
    return "shadow-[inset_0_-2px_0_0_var(--color-link)]";
  }
  return "shadow-[inset_0_2px_0_0_var(--color-link)]";
}

function intoMark({ key, shown }: Marking): string {
  const { dragged, over } = shown;
  if (over === null || dragged === null || dragged.kind === "folder") {
    return "";
  }
  if (over.key === key) {
    return "bg-accent";
  }
  return "";
}

function draggedKey(dragged: DragShown["dragged"]): string {
  if (dragged === null) {
    return "";
  }
  if (dragged.kind === "channel") {
    return `channel:${dragged.channel}`;
  }
  return `folder:${dragged.folder}`;
}

function fadedMark({ key, shown }: Marking): string {
  if (draggedKey(shown.dragged) === key) {
    return "opacity-50";
  }
  return "";
}

export { dropMark, fadedMark, intoMark };
