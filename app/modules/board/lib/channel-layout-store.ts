import type { ChannelLayout, ChannelLayoutResponse, FolderId } from "../../channels/index.ts";
import type { CookoutClient } from "../../sdk/index.ts";

type LayoutClient = Pick<CookoutClient, "channelLayout" | "setChannelLayout" | "setClosedFolders">;

interface LoadedLayout {
  readonly layout: ChannelLayout;
  readonly closed: readonly FolderId[];
}

interface ChannelLayoutState {
  readonly loaded: LoadedLayout | null;
  readonly organizing: boolean;
}

interface ChannelLayoutStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly snapshot: () => ChannelLayoutState;
  readonly setLayout: (layout: ChannelLayout) => void;
  readonly setClosed: (closed: readonly FolderId[]) => void;
  readonly setOrganizing: (organizing: boolean) => void;
}

interface Held {
  readonly state: () => ChannelLayoutState;
  readonly put: (next: ChannelLayoutState) => void;
  readonly listeners: Set<() => void>;
}

interface Asking {
  readonly held: Held;
  readonly client: LayoutClient;
}

const STEP = 1;
const LOADING: ChannelLayoutState = { loaded: null, organizing: false };

function heldState(): Held {
  let state = LOADING;
  const listeners = new Set<() => void>();
  return {
    listeners,
    put: (next) => {
      state = next;
      for (const listener of listeners) {
        listener();
      }
    },
    state: () => state,
  };
}

async function layoutOrNull(client: LayoutClient): Promise<ChannelLayoutResponse | null> {
  try {
    const found = await client.channelLayout();
    return found;
  } catch {
    return null;
  }
}

function asker({ client, held }: Asking): (ask: () => Promise<ChannelLayoutResponse>) => Promise<void> {
  let change = 0;
  function took(at: number, { closed, layout }: ChannelLayoutResponse): void {
    if (at === change) {
      held.put({ ...held.state(), loaded: { closed, layout } });
    }
  }
  return async (ask) => {
    change += STEP;
    const at = change;
    try {
      took(at, await ask());
    } catch {
      const found = await layoutOrNull(client);
      if (found !== null) {
        took(at, found);
      }
    }
  };
}

function shown(held: Held, change: Partial<LoadedLayout>): void {
  const { loaded } = held.state();
  if (loaded !== null) {
    held.put({ ...held.state(), loaded: { ...loaded, ...change } });
  }
}

function createChannelLayoutStore(client: LayoutClient): ChannelLayoutStore {
  const held = heldState();
  const sent = asker({ client, held });
  let asking: Promise<void> | null = null;
  return {
    setClosed: (closed) => {
      shown(held, { closed });
      asking = sent(async () => {
        const answer = await client.setClosedFolders(closed);
        return answer;
      });
    },
    setLayout: (layout) => {
      shown(held, { layout });
      asking = sent(async () => {
        const answer = await client.setChannelLayout(layout);
        return answer;
      });
    },
    setOrganizing: (organizing) => {
      held.put({ ...held.state(), organizing });
    },
    snapshot: held.state,
    subscribe: (listener) => {
      held.listeners.add(listener);
      asking ??= sent(async () => {
        const found = await client.channelLayout();
        return found;
      });
      return () => {
        held.listeners.delete(listener);
      };
    },
  };
}

export { type ChannelLayoutState, type ChannelLayoutStore, createChannelLayoutStore, type LayoutClient };
