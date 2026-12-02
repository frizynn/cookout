import type { ChannelLayout, ChannelLayoutResponse, FolderId } from "../../channels/index.ts";
import type { CookoutClient } from "../../sdk/index.ts";

type LayoutClient = Pick<CookoutClient, "channelLayout" | "setChannelLayout" | "setClosedFolders">;

interface LoadedLayout {
  readonly layout: ChannelLayout;
  readonly closed: readonly FolderId[];
  readonly version: number;
}

interface ChannelLayoutState {
  readonly loaded: LoadedLayout | null;
  readonly organizing: boolean;
  readonly renaming: FolderId | null;
}

interface ChannelLayoutStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly snapshot: () => ChannelLayoutState;
  readonly setLayout: (layout: ChannelLayout) => void;
  readonly setClosed: (closed: readonly FolderId[]) => void;
  readonly setOrganizing: (organizing: boolean) => void;
  readonly setRenaming: (renaming: FolderId | null) => void;
  readonly settled: () => Promise<void>;
}

interface Held {
  readonly state: () => ChannelLayoutState;
  readonly put: (next: ChannelLayoutState) => void;
  readonly change: (change: Partial<LoadedLayout>) => void;
  readonly listeners: Set<() => void>;
}

interface Sending {
  readonly held: Held;
  readonly client: LayoutClient;
}

interface Sender<Value> {
  readonly send: (value: Value) => void;
  readonly settled: () => Promise<void>;
}

const STEP = 1;
const LOADING: ChannelLayoutState = { loaded: null, organizing: false, renaming: null };

function heldState(): Held {
  let state = LOADING;
  const listeners = new Set<() => void>();
  function put(next: ChannelLayoutState): void {
    state = next;
    for (const listener of listeners) {
      listener();
    }
  }
  return {
    change: (change) => {
      if (state.loaded !== null) {
        put({ ...state, loaded: { ...state.loaded, ...change } });
      }
    },
    listeners,
    put,
    state: () => state,
  };
}

function whole({ closed, layout, version }: ChannelLayoutResponse): LoadedLayout {
  return { closed, layout, version };
}

async function readOrNull(client: LayoutClient): Promise<ChannelLayoutResponse | null> {
  try {
    const found = await client.channelLayout();
    return found;
  } catch {
    return null;
  }
}

async function versionAfter(client: LayoutClient, loaded: LoadedLayout): Promise<number | null> {
  try {
    const answer = await client.setChannelLayout({ ...loaded.layout, version: loaded.version });
    return answer.version;
  } catch {
    return null;
  }
}

function layoutSender({ client, held }: Sending): Sender<boolean> {
  let dirty = false;
  let busy = false;
  let running: Promise<void> = Promise.resolve();
  async function readNow(): Promise<void> {
    const found = await readOrNull(client);
    if (found !== null && !dirty) {
      held.put({ ...held.state(), loaded: whole(found) });
    }
  }
  async function flush(): Promise<void> {
    const { loaded } = held.state();
    if (!dirty || loaded === null) {
      return;
    }
    dirty = false;
    const version = await versionAfter(client, loaded);
    if (version === null) {
      await readNow();
    } else {
      held.change({ version });
    }
    await flush();
  }
  async function run(reading: boolean): Promise<void> {
    busy = true;
    if (reading) {
      await readNow();
    }
    await flush();
    busy = false;
  }
  return {
    send: (reading) => {
      dirty ||= !reading;
      if (!busy) {
        running = run(reading);
      }
    },
    settled: async () => {
      await running;
    },
  };
}

function closedSender({ client, held }: Sending): Sender<readonly FolderId[]> {
  let asked = 0;
  let running: Promise<void> = Promise.resolve();
  async function send(closed: readonly FolderId[], at: number): Promise<void> {
    const answer = await client.setClosedFolders(closed).catch(() => null);
    if (answer !== null && at === asked) {
      held.change({ closed: answer.closed });
    }
  }
  return {
    send: (closed) => {
      held.change({ closed });
      asked += STEP;
      running = send(closed, asked);
    },
    settled: async () => {
      await running;
    },
  };
}

function createChannelLayoutStore(client: LayoutClient): ChannelLayoutStore {
  const held = heldState();
  const layout = layoutSender({ client, held });
  const closedOnes = closedSender({ client, held });
  return {
    setClosed: closedOnes.send,
    setLayout: (changed) => {
      if (held.state().loaded !== null) {
        held.change({ layout: changed });
        layout.send(false);
      }
    },
    setOrganizing: (organizing) => {
      held.put({ ...held.state(), organizing });
      if (organizing) {
        layout.send(true);
      }
    },
    setRenaming: (renaming) => {
      held.put({ ...held.state(), renaming });
    },
    settled: async () => {
      await Promise.all([layout.settled(), closedOnes.settled()]);
    },
    snapshot: held.state,
    subscribe: (listener) => {
      held.listeners.add(listener);
      if (held.state().loaded === null) {
        layout.send(true);
      }
      return () => {
        held.listeners.delete(listener);
      };
    },
  };
}

export { type ChannelLayoutStore, createChannelLayoutStore, type LayoutClient };
