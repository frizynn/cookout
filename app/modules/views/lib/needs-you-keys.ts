import type { Act } from "../../keymap/index.ts";
import type { DoneNote } from "../../unread/index.ts";

const NEEDS_YOU = "[data-needs-you]";
const FIRST_CONTROL = "button, a";
const NOT_FOUND = -1;

function groupsNow(): readonly Element[] {
  return [...globalThis.document.querySelectorAll(NEEDS_YOU)];
}

function groupCount(): number {
  return groupsNow().length;
}

function focusedGroupAt(): number {
  const active = globalThis.document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return NOT_FOUND;
  }
  const group = active.closest(NEEDS_YOU);
  if (group === null) {
    return NOT_FOUND;
  }
  return groupsNow().indexOf(group);
}

function inGroupAt(at: number, selector: string): HTMLElement | null {
  const group = groupsNow().at(at);
  if (!(group instanceof HTMLElement)) {
    return null;
  }
  return group.querySelector<HTMLElement>(selector);
}

function focusGroupAt(at: number): boolean {
  const control = inGroupAt(at, FIRST_CONTROL);
  if (control === null) {
    return false;
  }
  control.focus();
  return true;
}

interface InGroup {
  readonly keys: string;
  readonly act: Act;
}

function inGroup({ act, keys }: InGroup): Act {
  return (event) => {
    const at = focusedGroupAt();
    if (at === NOT_FOUND) {
      return act(event);
    }
    const button = inGroupAt(at, `[aria-keyshortcuts="${keys}"]`);
    if (button === null) {
      return false;
    }
    button.click();
    return true;
  };
}

interface UndoFirst {
  readonly doneNote: Pick<DoneNote, "snapshot" | "undo">;
  readonly act: Act;
}

function undoFirst({ act, doneNote }: UndoFirst): Act {
  return (event) => {
    if (doneNote.snapshot() === null) {
      return act(event);
    }
    doneNote.undo();
    return true;
  };
}

export { focusGroupAt, focusedGroupAt, groupCount, inGroup, undoFirst };
