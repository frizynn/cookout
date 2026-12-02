import type { ChannelActions } from "./use-channel-menu.ts";
import { ChannelBadges } from "./channel-badges.tsx";
import type { ChannelDrag } from "./use-channel-drop.ts";
import type { ChannelName } from "../../sdk/index.ts";
import { NavLink } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { UnreadCounts } from "../../unread/index.ts";
import { hasUnread } from "./unread-counts.ts";
import { hrefOf } from "../../paths/index.ts";
import { memo } from "react";
import { sameProps } from "./same-props.ts";
import { useChannelDrop } from "./use-channel-drop.ts";
import { useChannelMenu } from "./use-channel-menu.ts";

interface ChannelRowProps {
  readonly actions: ChannelActions;
  readonly channel: ChannelName;
  readonly open: boolean;
  readonly counts: UnreadCounts;
  readonly drag: ChannelDrag;
}

function ChannelRowView(props: ChannelRowProps): ReactNode {
  const { channel, counts } = props;
  const { drag } = props;
  const menu = useChannelMenu({ ...props.actions, channel, counts });
  const drop = useChannelDrop({ channel, drag });
  return (
    <NavLink
      active={props.open}
      drop={drop}
      href={hrefOf({ channel, name: "channel" })}
      icon="channel"
      label={`#${channel}`}
      marked={hasUnread(counts)}
      menu={menu}
    >
      <ChannelBadges counts={counts} />
    </NavLink>
  );
}

export const ChannelRow = memo(ChannelRowView, sameProps("counts"));
