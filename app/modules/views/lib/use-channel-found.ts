import type { Channel, ChannelName } from "../../sdk/index.ts";
import { useChannelLayout } from "./use-channel-layout.ts";
import { useChannels } from "./use-board.ts";

interface ChannelFound {
  readonly channel: Channel | null;
  readonly folder: string | null;
}

function useChannelFound(name: ChannelName): ChannelFound {
  const channels = useChannels();
  const { layout } = useChannelLayout(channels);
  const folder = layout.folders.find((each) => each.channels.includes(name)) ?? null;
  if (channels.status !== "loaded") {
    return { channel: null, folder: null };
  }
  const channel = channels.channels.find((each) => each.name === name) ?? null;
  if (folder === null) {
    return { channel, folder: null };
  }
  return { channel, folder: folder.name };
}

export { type ChannelFound, useChannelFound };
