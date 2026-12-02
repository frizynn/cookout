import type { ActionMenuParts, MenuChoice } from "../../design-system/messages.tsx";
import type { BoardCalls, SubscriptionsState } from "../../board/index.ts";
import type { Unread, UnreadCounts } from "../../unread/index.ts";
import { useBoardStore, useSubscriptions } from "./use-board.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { Keymap } from "../../keymap/index.ts";
import { hasUnread } from "./unread-counts.ts";
import { hrefOf } from "../../paths/index.ts";
import { useMemo } from "react";

const TEXT = {
  delete: "Delete channel",
  markRead: "Mark all as read",
  schedules: "Scheduled messages",
  subscribe: "Subscribe",
  unsubscribe: "Unsubscribe",
} as const;

interface ChannelActions {
  readonly admin: boolean;
  readonly keymap: Keymap;
  readonly unread: Unread;
}

interface ChannelMenuOf extends ChannelActions {
  readonly channel: ChannelName;
  readonly counts: UnreadCounts;
}

interface SubscriptionOf {
  readonly channel: ChannelName;
  readonly keymap: Keymap;
  readonly state: SubscriptionsState;
  readonly setSubscribed: BoardCalls["setSubscribed"];
}

function wordsOf(subscribed: boolean): Pick<MenuChoice, "icon" | "label"> {
  if (subscribed) {
    return { icon: "unsubscribe", label: TEXT.unsubscribe };
  }
  return { icon: "subscribe", label: TEXT.subscribe };
}

function subscriptionChoices({ channel, keymap, setSubscribed, state }: SubscriptionOf): readonly MenuChoice[] {
  if (state.status !== "loaded") {
    return [];
  }
  const disabled = state.change.status === "changing";
  const subscribed = state.channels.includes(channel);
  function flip(): void {
    setSubscribed(channel, !subscribed, "channel-menu");
  }
  return [
    { ...wordsOf(subscribed), disabled, href: null, keys: keymap.shortcutOf("toggleSubscription"), onSelect: flip },
  ];
}

const NO_KEYS = { keys: "", label: "" } as const;

interface DeleteOf {
  readonly admin: boolean;
  readonly channel: ChannelName;
  readonly askDeleteChannel: BoardCalls["askDeleteChannel"];
}

function deleteChoices({ admin, askDeleteChannel, channel }: DeleteOf): readonly MenuChoice[] {
  if (!admin) {
    return [];
  }
  function ask(): void {
    askDeleteChannel(channel);
  }
  return [{ destructive: true, href: null, icon: "delete", keys: NO_KEYS, label: TEXT.delete, onSelect: ask }];
}

function useChannelMenu({ admin, channel, counts, keymap, unread }: ChannelMenuOf): ActionMenuParts {
  const { askDeleteChannel, setSubscribed } = useBoardStore().calls;
  const state = useSubscriptions();
  const unseen = hasUnread(counts);
  return useMemo(() => {
    function markRead(): void {
      unread.markChannelRead(channel);
    }
    return {
      choices: [
        {
          disabled: !unseen,
          href: null,
          icon: "mark-read",
          keys: keymap.shortcutOf("markChannelRead"),
          label: TEXT.markRead,
          onSelect: markRead,
        },
        ...subscriptionChoices({ channel, keymap, setSubscribed, state }),
        {
          href: hrefOf({ channel, name: "schedules", selected: null }),
          icon: "schedule",
          keys: keymap.shortcutOf("openSchedules"),
          label: TEXT.schedules,
          onSelect: null,
        },
        ...deleteChoices({ admin, askDeleteChannel, channel }),
      ],
      label: `#${channel} actions`,
    };
  }, [admin, askDeleteChannel, channel, keymap, setSubscribed, state, unread, unseen]);
}

export { type ChannelActions, useChannelMenu };
