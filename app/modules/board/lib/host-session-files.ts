import type { HostSessionAnswer, HostSessionAsk } from "../../agent-sessions/host-session-asks.ts";
import type { AskClient } from "./host-session-reads.ts";
import type { HostSessionPlace } from "./host-session-chat-state.ts";
import type { Refusal } from "../../sdk/index.ts";
import { keyOf } from "./host-session-chat-state.ts";
import { refusedAs } from "./subscriptions-slice.ts";

type Changes = Extract<HostSessionAnswer, { readonly kind: "changes" }>;
type Folder = Extract<HostSessionAnswer, { readonly kind: "folder" }>;
type FileText = Extract<HostSessionAnswer, { readonly kind: "file" }>;

type Reading = "changes" | "folder" | "file" | "shell";

interface SessionFilesState {
  readonly changes: Changes | null;
  readonly folder: Folder | null;
  readonly file: FileText | null;
  readonly reading: Reading | null;
  readonly refusal: Refusal | null;
  readonly shells: readonly string[];
  readonly shell: string | null;
}

interface SessionFilesStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly snapshot: (place: HostSessionPlace) => SessionFilesState;
  readonly changes: (place: HostSessionPlace) => void;
  readonly folder: (place: HostSessionPlace, path: string) => void;
  readonly file: (place: HostSessionPlace, path: string) => void;
  readonly closeFile: (place: HostSessionPlace) => void;
  readonly openShell: (place: HostSessionPlace) => void;
  readonly showShell: (place: HostSessionPlace, shell: string) => void;
  readonly closeShell: (place: HostSessionPlace, shell: string) => void;
}

const EMPTY: SessionFilesState = {
  changes: null,
  file: null,
  folder: null,
  reading: null,
  refusal: null,
  shell: null,
  shells: [],
};

const LAST = -1;

function lastOf(shells: readonly string[]): string | null {
  return shells.at(LAST) ?? null;
}

function applied(answer: HostSessionAnswer, before: SessionFilesState): Partial<SessionFilesState> {
  if (answer.kind === "changes") {
    return { changes: answer };
  }
  if (answer.kind === "folder") {
    return { file: null, folder: answer };
  }
  if (answer.kind === "file") {
    return { file: answer };
  }
  if (answer.kind === "started") {
    return { shell: answer.session, shells: [...before.shells, answer.session] };
  }
  return {};
}

interface Kept {
  readonly snapshot: (place: HostSessionPlace) => SessionFilesState;
  readonly put: (place: HostSessionPlace, next: Partial<SessionFilesState>) => void;
  readonly subscribe: (listener: () => void) => () => void;
}

function keptStates(): Kept {
  const states = new Map<string, SessionFilesState>();
  const listeners = new Set<() => void>();
  function snapshot(place: HostSessionPlace): SessionFilesState {
    return states.get(keyOf(place)) ?? EMPTY;
  }
  return {
    put: (place, next) => {
      states.set(keyOf(place), { ...snapshot(place), ...next });
      for (const listener of listeners) {
        listener();
      }
    },
    snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

interface Asking {
  readonly client: AskClient;
  readonly kept: Kept;
  readonly place: HostSessionPlace;
}

async function ask({ client, kept, place }: Asking, asked: HostSessionAsk, reading: Reading): Promise<void> {
  kept.put(place, { reading, refusal: null });
  try {
    const answer = await client.askHostSession(place, asked);
    kept.put(place, { ...applied(answer, kept.snapshot(place)), reading: null });
  } catch (error: unknown) {
    kept.put(place, { reading: null, refusal: refusedAs(error) });
  }
}

function createHostSessionFiles(client: AskClient): SessionFilesStore {
  const kept = keptStates();
  let running: Promise<unknown> = Promise.resolve(true);
  function asking(place: HostSessionPlace, asked: HostSessionAsk, reading: Reading): void {
    running = Promise.allSettled([running, ask({ client, kept, place }, asked, reading)]);
  }
  return {
    changes: (place) => {
      asking(place, { kind: "changes" }, "changes");
    },
    closeFile: (place) => {
      kept.put(place, { file: null });
    },
    closeShell: (place, shell) => {
      const shells = kept.snapshot(place).shells.filter((each) => each !== shell);
      kept.put(place, { shell: lastOf(shells), shells });
    },
    file: (place, path) => {
      asking(place, { kind: "file", path }, "file");
    },
    folder: (place, path) => {
      asking(place, { kind: "folder", path }, "folder");
    },
    openShell: (place) => {
      asking(place, { kind: "shell" }, "shell");
    },
    showShell: (place, shell) => {
      kept.put(place, { shell });
    },
    snapshot: kept.snapshot,
    subscribe: kept.subscribe,
  };
}

export { createHostSessionFiles, type SessionFilesState, type SessionFilesStore };
