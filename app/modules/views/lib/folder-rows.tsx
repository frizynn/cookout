import type { ChannelActions } from "./use-channel-menu.ts";
import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelName } from "../../sdk/index.ts";
import { ChannelRow } from "./channel-row.tsx";
import { NO_COUNTS } from "../../unread/index.ts";
import type { ReactNode } from "react";
import type { UnreadCounts } from "../../unread/index.ts";

interface FolderRowsProps {
  readonly actions: ChannelActions;
  readonly channels: readonly ChannelName[];
  readonly open: ChannelName | null;
  readonly counts: ReadonlyMap<ChannelName, UnreadCounts>;
  readonly drag: ChannelDrag;
}

export function FolderRows(props: FolderRowsProps): ReactNode {
  const { counts } = props;
  return props.channels.map((channel) => (
    <ChannelRow
      actions={props.actions}
      channel={channel}
      counts={counts.get(channel) ?? NO_COUNTS}
      drag={props.drag}
      key={channel}
      open={props.open === channel}
    />
  ));
}

export type { FolderRowsProps };
