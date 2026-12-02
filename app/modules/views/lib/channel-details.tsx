import type { ChannelName } from "../../sdk/index.ts";
import { ChannelPanel } from "./channel-panel.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

interface ChannelDetailsProps {
  readonly layout: Layout;
  readonly channel: ChannelName;
  readonly threadOpen: boolean;
  readonly me: string;
  readonly besideProfile: boolean;
}

export function ChannelDetails(props: ChannelDetailsProps): ReactNode {
  const { layout } = props;
  const { channelPanel } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  if (props.threadOpen || !channelPanel || props.besideProfile) {
    return null;
  }
  return <ChannelPanel channel={props.channel} layout={layout} me={props.me} />;
}
