import type { HostedAction, HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostSessionPlace } from "./host-session-chat-state.ts";
import type { Refusal } from "../../sdk/index.ts";

interface HostedChange {
  readonly action: HostedAction;
  readonly target?: string;
  readonly fields: Readonly<Record<string, string>>;
}

interface HostedConfirming {
  readonly question: string;
  readonly change: HostedChange;
}

interface HostedFile {
  readonly of: "memory" | "skill";
  readonly name: string;
  readonly text: string;
  readonly version: string;
}

interface HostedConflict {
  readonly reason: string;
  readonly yours: string;
}

interface HostedPageState {
  readonly key: string | null;
  readonly page: HostedPage | null;
  readonly loaded: boolean;
  readonly refusal: Refusal | null;
  readonly busy: boolean;
  readonly changeRefusal: Refusal | null;
  readonly changed: number;
  readonly file: HostedFile | null;
  readonly confirming: HostedConfirming | null;
  readonly editing: string | null;
  readonly drafting: "avatar" | "file" | "name" | "settings" | "skill" | "task" | null;
  readonly conflict: HostedConflict | null;
}

interface HostedLive {
  readonly place: HostSessionPlace;
  readonly listeners: Set<() => void>;
}

interface HeldPage {
  readonly state: () => HostedPageState;
  readonly live: () => HostedLive | null;
  readonly put: (next: Partial<HostedPageState>) => void;
  readonly open: (place: HostSessionPlace) => HostedLive;
  readonly close: () => void;
  readonly background: (work: Promise<void>) => void;
}

const EMPTY: HostedPageState = {
  busy: false,
  changeRefusal: null,
  changed: 0,
  confirming: null,
  conflict: null,
  drafting: null,
  editing: null,
  file: null,
  key: null,
  loaded: false,
  page: null,
  refusal: null,
};

const NO_LISTENERS: ReadonlySet<() => void> = new Set();

function placeKey({ host, session }: HostSessionPlace): string {
  return `${host}/${session}`;
}

function listenersOf(live: HostedLive | null): ReadonlySet<() => void> {
  if (live === null) {
    return NO_LISTENERS;
  }
  return live.listeners;
}

function heldPage(): HeldPage {
  let state = EMPTY;
  let live: HostedLive | null = null;
  let running: Promise<unknown> = Promise.resolve(true);
  return {
    background: (work) => {
      running = Promise.allSettled([running, work]);
    },
    close: () => {
      live = null;
    },
    live: () => live,
    open: (place) => {
      live = { listeners: new Set(), place };
      state = { ...EMPTY, key: placeKey(place) };
      return live;
    },
    put: (next) => {
      state = { ...state, ...next };
      for (const listener of listenersOf(live)) {
        listener();
      }
    },
    state: () => state,
  };
}

export {
  heldPage,
  type HostedConflict,
  type HeldPage,
  type HostedChange,
  type HostedConfirming,
  type HostedFile,
  type HostedPageState,
  placeKey,
};
