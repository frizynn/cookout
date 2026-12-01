import type { ChannelActions } from "./use-channel-menu.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { ChannelsState } from "../../board/index.ts";
import { FolderList } from "./folder-list.tsx";
import { OrganizedChannels } from "./organized-channels.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import type { UnreadCounts } from "../../unread/index.ts";
import { openChannel } from "./channel-order.ts";
import { useChannelLayout } from "./use-channel-layout.ts";

interface ChannelListProps {
  readonly actions: ChannelActions;
  readonly channels: ChannelsState;
  readonly route: Route;
  readonly counts: ReadonlyMap<ChannelName, UnreadCounts>;
}

export function ChannelList(props: ChannelListProps): ReactNode {
  const view = useChannelLayout(props.channels);
  if (view.organizing) {
    return <OrganizedChannels view={view} />;
  }
  return <FolderList actions={props.actions} counts={props.counts} open={openChannel(props.route)} view={view} />;
}
