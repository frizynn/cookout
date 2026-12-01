import type { ChannelLayoutCalls, ChannelRoutingCalls } from "../../channels/client.ts";
import type { ChannelResponse, CreateChannelRequest, ListChannelsResponse } from "../../channels/index.ts";
import {
  boardLimitsPath,
  channelLayoutPath,
  channelPath,
  channelRoutingPath,
  channelsPath,
  closedFoldersPath,
  wakeOptionsPath,
} from "../../channels/index.ts";
import { getJson, send } from "./request.ts";
import {
  isBoardLimitsResponse,
  isChannelLayoutResponse,
  isChannelResponse,
  isChannelRoutingResponse,
  isListChannelsResponse,
  isWakeOptionsResponse,
} from "./generated/validators.js";
import type { ClientConnection } from "./request.ts";
import type { ScheduledMessageCalls } from "../../scheduled-messages/client.ts";
import { scheduledMessageCalls } from "./scheduled-messages.ts";

interface ChannelCalls {
  readonly createChannel: (request: CreateChannelRequest) => Promise<ChannelResponse>;
  readonly listChannels: () => Promise<ListChannelsResponse>;
  readonly listSubscribedChannels: () => Promise<ListChannelsResponse>;
  readonly getChannel: (name: string) => Promise<ChannelResponse>;
  readonly deleteChannel: (name: string) => Promise<ChannelResponse>;
}

function channelRoutingCalls(server: ClientConnection): ChannelRoutingCalls {
  return {
    boardLimits: async () => {
      const found = await getJson(server, boardLimitsPath, isBoardLimitsResponse);
      return found;
    },
    setBoardLimits: async (body) => {
      const set = await send(server, { body, isExpected: isBoardLimitsResponse, method: "PUT", path: boardLimitsPath });
      return set;
    },
    setChannelRouting: async (name, body) => {
      const set = await send(server, {
        body,
        isExpected: isChannelRoutingResponse,
        method: "PUT",
        params: { name },
        path: channelRoutingPath,
      });
      return set;
    },
    wakeOptions: async () => {
      const found = await getJson(server, wakeOptionsPath, isWakeOptionsResponse);
      return found;
    },
  };
}
function channelLayoutCalls(server: ClientConnection): ChannelLayoutCalls {
  return {
    channelLayout: async () => {
      const found = await getJson(server, channelLayoutPath, isChannelLayoutResponse);
      return found;
    },
    setChannelLayout: async (body) => {
      const set = await send(server, {
        body,
        isExpected: isChannelLayoutResponse,
        method: "PUT",
        path: channelLayoutPath,
      });
      return set;
    },
    setClosedFolders: async (closed) => {
      const set = await send(server, {
        body: { closed },
        isExpected: isChannelLayoutResponse,
        method: "PUT",
        path: closedFoldersPath,
      });
      return set;
    },
  };
}

function channelCalls(
  server: ClientConnection,
): ChannelCalls & ScheduledMessageCalls & ChannelRoutingCalls & ChannelLayoutCalls {
  return {
    ...channelLayoutCalls(server),
    ...scheduledMessageCalls(server),
    ...channelRoutingCalls(server),
    createChannel: async (body) => {
      const created = await send(server, { body, isExpected: isChannelResponse, method: "POST", path: channelsPath });
      return created;
    },
    deleteChannel: async (name) => {
      const deleted = await send(server, {
        isExpected: isChannelResponse,
        method: "DELETE",
        params: { name },
        path: channelPath,
      });
      return deleted;
    },
    getChannel: async (name) => {
      const found = await send(server, {
        isExpected: isChannelResponse,
        method: "GET",
        params: { name },
        path: channelPath,
      });
      return found;
    },
    listChannels: async () => {
      const listed = await getJson(server, channelsPath, isListChannelsResponse);
      return listed;
    },
    listSubscribedChannels: async () => {
      const listed = await send(server, {
        isExpected: isListChannelsResponse,
        method: "GET",
        path: channelsPath,
        query: { subscribed: "true" },
      });
      return listed;
    },
  };
}

export type {
  Channel,
  ChannelName,
  ChannelResponse,
  CreateChannelRequest,
  ListChannelsResponse,
} from "../../channels/index.ts";
export { channelCalls };
