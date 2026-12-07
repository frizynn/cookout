interface DoneNoteShown {
  readonly text: string;
  readonly undo: () => void;
}

type DoneNoteState = DoneNoteShown | null;

interface DoneNote {
  readonly subscribe: (listener: () => void) => () => void;
  readonly snapshot: () => DoneNoteState;
  readonly show: (shown: DoneNoteShown) => void;
  readonly undo: () => void;
  readonly dismiss: () => void;
}

const SHOWN_MS = 6000;

function createDoneNote(): DoneNote {
  let state: DoneNoteState = null;
  let hide: ReturnType<typeof globalThis.setTimeout> | null = null;
  const listeners = new Set<() => void>();
  function put(next: DoneNoteState): void {
    if (hide !== null) {
      globalThis.clearTimeout(hide);
      hide = null;
    }
    state = next;
    for (const listener of listeners) {
      listener();
    }
  }
  return {
    dismiss: () => {
      put(null);
    },
    show: (shown) => {
      put(shown);
      hide = globalThis.setTimeout(() => {
        put(null);
      }, SHOWN_MS);
    },
    snapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    undo: () => {
      const shown = state;
      put(null);
      if (shown !== null) {
        shown.undo();
      }
    },
  };
}

export { type DoneNote, type DoneNoteShown, type DoneNoteState, createDoneNote };
