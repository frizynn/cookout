import type { ChannelName, MessageId } from "../../sdk/index.ts";
import type { ChannelsState, WebhookCommandsState } from "./listed-slices.ts";
import type { OwnOptions, OwnParts, Quotes, Schedules } from "./own-parts.ts";
import type { ThreadPlace, Threads } from "./threads-part.ts";
import type { BoardCalls } from "./board-calls.ts";
import type { ChannelPages } from "./channel-pages.ts";
import type { ClosingRefusal } from "./thread-closing.ts";
import type { MessagesHeld } from "./messages-table.ts";
import type { ReplyRequest } from "./thread-reads.ts";
import type { SubscriptionsState } from "./subscriptions-slice.ts";
import { createOwnParts } from "./own-parts.ts";

type Subscribe = (listener: () => void) => () => void;

interface ChannelPageCalls extends Omit<ChannelPages, "back" | "show"> {
  readonly subscribeShowing: (name: ChannelName) => Subscribe;
}

interface ThreadCalls extends Pick<Threads, "call" | "editCallData"> {
  readonly subscribeShowing: (place: ThreadPlace) => Subscribe;
  readonly reply: (place: ThreadPlace, request: ReplyRequest) => void;
  readonly ack: (place: ThreadPlace, id: MessageId) => void;
}

type OwnShown = "channels" | "webhookCommands" | "schedules" | "subscriptions";

interface OwnShowing {
  readonly channelPages: ChannelPageCalls;
  readonly threads: ThreadCalls;
  readonly subscribeShowingBefore: (place: ThreadPlace) => Subscribe;
  readonly subscribeShowingQuote: (id: MessageId) => Subscribe;
  readonly calls: BoardCalls;
  readonly dismissNotice: () => void;
}

interface OwnState {
  readonly channels: ChannelsState;
  readonly notice: ChannelName | null;
  readonly webhookCommands: WebhookCommandsState;
  readonly schedules: Schedules;
  readonly subscriptions: SubscriptionsState;
  readonly messages: MessagesHeld;
  readonly quotes: Quotes;
  readonly closingRefusal: ClosingRefusal | null;
  readonly messageDeleting: ReturnType<BoardCalls["deleting"]>;
  readonly channelDeleting: ReturnType<BoardCalls["channelDeleting"]>;
  readonly titleAsked: MessageId | null;
}

interface Following {
  readonly follow: () => void;
  readonly subscribe: Subscribe;
}

interface Own {
  readonly parts: OwnParts;
  readonly state: () => OwnState;
  readonly subscribers: (following: Following) => Readonly<Record<OwnShown, Subscribe>>;
  readonly showing: (following: Following) => OwnShowing;
}

function followedBy({ follow, subscribe }: Following, show: (listener: () => void) => () => void): Subscribe {
  return (listener) => {
    follow();
    const unsubscribe = subscribe(listener);
    const hide = show(listener);
    return () => {
      unsubscribe();
      hide();
    };
  };
}

interface Shown {
  readonly show: () => void;
  readonly hide: () => void;
}

function showingPart(following: Following, part: Shown): Subscribe {
  return followedBy(following, () => {
    part.show();
    return part.hide;
  });
}

function quoteShowing(following: Following, quotes: OwnParts["quotes"]): (id: MessageId) => Subscribe {
  const subscribers = new Map<MessageId, Subscribe>();
  return (id) => {
    const found =
      subscribers.get(id) ??
      showingPart(following, {
        hide: () => {
          quotes.hide(id);
        },
        show: () => {
          quotes.show(id);
        },
      });
    subscribers.set(id, found);
    return found;
  };
}

function showingOf(own: OwnParts, following: Following): OwnShowing {
  const { messages } = own;
  const { pages, threads } = messages;
  return {
    calls: own.calls,
    channelPages: {
      ack: pages.ack,
      call: pages.call,
      editCallData: pages.editCallData,
      loadOlder: pages.loadOlder,
      post: pages.post,
      showClosed: pages.showClosed,
      subscribeShowing: (name) => followedBy(following, () => pages.show(name)),
    },
    dismissNotice: own.dismissNotice,
    subscribeShowingBefore: (place) => followedBy(following, () => messages.showBefore(place)),
    subscribeShowingQuote: quoteShowing(following, own.quotes),
    threads: {
      ack: threads.ack,
      call: threads.call,
      editCallData: threads.editCallData,
      reply: threads.reply,
      subscribeShowing: (place) => followedBy(following, (listener) => threads.show(place, listener)),
    },
  };
}

function createOwn(options: OwnOptions): Own {
  const parts = createOwnParts(options);
  return {
    parts,
    showing: (following) => showingOf(parts, following),
    state: () => ({
      channelDeleting: parts.calls.channelDeleting(),
      channels: parts.channels.state(),
      closingRefusal: parts.calls.closingRefusal(),
      messageDeleting: parts.calls.deleting(),
      messages: parts.messages.state(),
      notice: parts.notice(),
      quotes: parts.quotes.state(),
      schedules: parts.schedules.state(),
      subscriptions: parts.subscriptions.state(),
      titleAsked: parts.calls.titleAsked(),
      webhookCommands: parts.webhookCommands.state(),
    }),
    subscribers: (following) => ({
      channels: showingPart(following, parts.channels),
      schedules: showingPart(following, parts.schedules),
      subscriptions: showingPart(following, parts.subscriptions),
      webhookCommands: showingPart(following, parts.webhookCommands),
    }),
  };
}

export type { OwnClient } from "./own-parts.ts";
export { type OwnShowing, type OwnState, createOwn };
