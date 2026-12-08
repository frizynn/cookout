import type {
  HostSessionEntry,
  HostSessionPrompt,
  HostSessionSettings,
  HostSessionStatus,
  HostSessionTemplate,
} from "../../agent-sessions/host-session-asks.ts";
import type { IdentityName, Refusal } from "../../sdk/index.ts";

interface HostSessionPlace {
  readonly host: string;
  readonly session: string;
}

interface Outgoing {
  readonly text: string;
  readonly images: readonly Blob[];
  readonly failed: boolean;
}

interface HostSessionChatState {
  readonly key: string | null;
  readonly entries: readonly HostSessionEntry[];
  readonly before: string | null;
  readonly waiting: HostSessionPrompt | null;
  readonly settings: HostSessionSettings;
  readonly status: HostSessionStatus;
  readonly loaded: boolean;
  readonly refusal: Refusal | null;
  readonly pending: string | null;
  readonly pendingImages: readonly Blob[];
  readonly sending: boolean;
  readonly outgoing: Outgoing | null;
  readonly settled: readonly string[];
  readonly sendRefusal: Refusal | null;
  readonly sent: number;
  readonly registering: boolean;
  readonly registered: IdentityName | null;
  readonly registerRefusal: Refusal | null;
  readonly templates: readonly HostSessionTemplate[] | null;
  readonly opening: boolean;
  readonly opened: string | null;
  readonly openRefusal: Refusal | null;
}

type Tab = "chat" | "terminal";

interface Live {
  readonly place: HostSessionPlace;
  readonly listeners: Set<() => void>;
  readonly timers: Map<Tab, ReturnType<typeof globalThis.setInterval>>;
}

interface Held {
  readonly state: () => HostSessionChatState;
  readonly live: () => Live | null;
  readonly put: (next: Partial<HostSessionChatState>) => void;
  readonly open: (place: HostSessionPlace) => Live;
  readonly close: () => void;
  readonly background: (work: Promise<void>) => void;
}

const EMPTY: HostSessionChatState = {
  before: null,
  entries: [],
  key: null,
  loaded: false,
  openRefusal: null,
  opened: null,
  opening: false,
  outgoing: null,
  pending: null,
  pendingImages: [],
  refusal: null,
  registerRefusal: null,
  registered: null,
  registering: false,
  sendRefusal: null,
  sending: false,
  sent: 0,
  settings: {},
  settled: [],
  status: {},
  templates: null,
  waiting: null,
};

const NO_LISTENERS: ReadonlySet<() => void> = new Set();

function keyOf({ host, session }: HostSessionPlace): string {
  return `${host}/${session}`;
}

function listenersOf(live: Live | null): ReadonlySet<() => void> {
  if (live === null) {
    return NO_LISTENERS;
  }
  return live.listeners;
}

function stopTimers(live: Live | null): void {
  if (live === null) {
    return;
  }
  for (const timer of live.timers.values()) {
    globalThis.clearInterval(timer);
  }
}

function heldChat(): Held {
  let state = EMPTY;
  let live: Live | null = null;
  let running: Promise<unknown> = Promise.resolve(true);
  return {
    background: (work) => {
      running = Promise.allSettled([running, work]);
    },
    close: () => {
      stopTimers(live);
      live = null;
    },
    live: () => live,
    open: (place) => {
      stopTimers(live);
      live = { listeners: new Set(), place, timers: new Map() };
      state = { ...EMPTY, key: keyOf(place) };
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

export { heldChat, type Held, type HostSessionChatState, type HostSessionPlace, keyOf, type Tab };
