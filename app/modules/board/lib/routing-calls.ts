import type {
  BoardLimits,
  ChannelRoutingResponse,
  SetChannelRoutingRequest,
  WakeOptions,
} from "../../channels/index.ts";
import type { ChannelLayoutStore, LayoutClient } from "./channel-layout-store.ts";
import type { ChannelName, CookoutClient, CookoutEvent, Refusal } from "../../sdk/index.ts";
import type { ChatClient } from "./host-session-sends.ts";
import type { HostSessionChatStore } from "./host-session-chat.ts";
import type { HostedPagesStore } from "./hosted-pages.ts";
import type { SessionFilesStore } from "./host-session-files.ts";
import type { SessionImagesStore } from "./host-session-images.ts";
import { createChannelLayoutStore } from "./channel-layout-store.ts";
import { createHostSessionChat } from "./host-session-chat.ts";
import { createHostSessionFiles } from "./host-session-files.ts";
import { createHostSessionImages } from "./host-session-images.ts";
import { createHostedPages } from "./hosted-pages.ts";
import { refusedAs } from "./subscriptions-slice.ts";

type RoutingClient = LayoutClient &
  ChatClient &
  Pick<CookoutClient, "boardLimits" | "setBoardLimits" | "setChannelRouting" | "wakeOptions">;

type Answer<Answered> = { readonly answer: Answered } | { readonly refusal: Refusal };

interface RoutingCalls {
  readonly setChannelRouting: (
    channel: ChannelName,
    request: SetChannelRoutingRequest,
  ) => Promise<Answer<ChannelRoutingResponse>>;
  readonly boardLimits: () => Promise<Answer<BoardLimits>>;
  readonly setBoardLimits: (limits: BoardLimits) => Promise<Answer<BoardLimits>>;
  readonly wakeOptions: () => Promise<Answer<WakeOptions>>;
  readonly channelLayout: ChannelLayoutStore;
  readonly hostSession: HostSessionChatStore;
  readonly hostSessionBeside: HostSessionChatStore;
  readonly hostSessionFiles: SessionFilesStore;
  readonly hostSessionImages: SessionImagesStore;
  readonly hosted: HostedPagesStore;
}

interface RoutingOptions {
  readonly client: RoutingClient;
  readonly heard: (event: CookoutEvent) => void;
}

async function answered<Answered>(asked: () => Promise<Answered>): Promise<Answer<Answered>> {
  try {
    const answer = await asked();
    return { answer };
  } catch (error: unknown) {
    return { refusal: refusedAs(error) };
  }
}

function routingCalls({ client, heard }: RoutingOptions): RoutingCalls {
  return {
    boardLimits: async () => {
      const limits = await answered(async () => {
        const found = await client.boardLimits();
        return found.limits;
      });
      return limits;
    },
    channelLayout: createChannelLayoutStore(client),
    hostSession: createHostSessionChat(client),
    hostSessionBeside: createHostSessionChat(client),
    hostSessionFiles: createHostSessionFiles(client),
    hostSessionImages: createHostSessionImages(client),
    hosted: createHostedPages(client),
    setBoardLimits: async (wanted) => {
      const limits = await answered(async () => {
        const set = await client.setBoardLimits(wanted);
        return set.limits;
      });
      return limits;
    },
    setChannelRouting: async (channel, request) => {
      const set = await answered(async () => {
        const answer = await client.setChannelRouting(channel, request);
        heard({ channel: answer.channel, type: "channel" });
        return answer;
      });
      return set;
    },
    wakeOptions: async () => {
      const options = await answered(async () => {
        const found = await client.wakeOptions();
        return found.options;
      });
      return options;
    },
  };
}

export { type Answer, type RoutingCalls, type RoutingClient, routingCalls };
