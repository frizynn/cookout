import type { ChannelLayout, ChannelName, FolderId } from "../../channels/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { ChannelSection } from "./channel-sections.ts";
import type { ChannelsState } from "../../board/index.ts";
import { emptyChannelLayout } from "../../channels/index.ts";
import { sectionsOf } from "./channel-sections.ts";
import { useBoardStore } from "./use-board.ts";

interface ChannelLayoutView {
  readonly sections: readonly ChannelSection[];
  readonly layout: ChannelLayout;
  readonly closed: ReadonlySet<FolderId>;
  readonly change: (layout: ChannelLayout) => void;
  readonly toggle: (folder: FolderId) => void;
  readonly organizing: boolean;
  readonly renaming: FolderId | null;
  readonly rename: (folder: FolderId | null) => void;
  readonly loaded: boolean;
}

const NO_CLOSED: readonly FolderId[] = [];

function namesOf(channels: ChannelsState): readonly ChannelName[] {
  if (channels.status !== "loaded") {
    return [];
  }
  return channels.channels.map((channel) => channel.name);
}

function toggled(closed: readonly FolderId[], folder: FolderId): readonly FolderId[] {
  if (closed.includes(folder)) {
    return closed.filter((id) => id !== folder);
  }
  return [...closed, folder];
}

interface Loaded {
  readonly layout: ChannelLayout;
  readonly closed: readonly FolderId[];
}

function loadedOr(loaded: Loaded | null): Loaded {
  if (loaded === null) {
    return { closed: NO_CLOSED, layout: emptyChannelLayout };
  }
  return loaded;
}

function useChannelLayout(channels: ChannelsState): ChannelLayoutView {
  const store = useBoardStore().calls.channelLayout;
  const state = useSyncExternalStore(store.subscribe, store.snapshot);
  return useMemo(() => {
    const { closed, layout } = loadedOr(state.loaded);
    return {
      change: store.setLayout,
      closed: new Set(closed),
      layout,
      loaded: state.loaded !== null,
      organizing: state.organizing,
      rename: store.setRenaming,
      renaming: state.renaming,
      sections: sectionsOf({ layout, names: namesOf(channels) }),
      toggle: (folder: FolderId) => {
        store.setClosed(toggled(closed, folder));
      },
    };
  }, [channels, state, store]);
}

export { type ChannelLayoutView, useChannelLayout };
