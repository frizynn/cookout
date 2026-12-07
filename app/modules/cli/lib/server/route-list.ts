import { addressLimitLayer, limitsLayer } from "../../../limits/server.ts";
import {
  agentSessionOwnerRoutes,
  agentSessionRoutes,
  agentSessionsLayer,
  hostSessionAskRoutes,
  hostSessionAsksLayer,
  hostSessionRoutes,
  hostSessionsLayer,
  hostTerminalRoutes,
  hostTerminalsLayer,
  joinCodeRoutes,
  joinRequestRoutes,
  openJoinCodeRoutes,
  openJoinRequestRoutes,
} from "../../../agent-sessions/server.ts";
import {
  avatarRoutes,
  deactivationRoutes,
  deletionRoutes,
  descriptionRoutes,
  displayNameRoutes,
  displayNamesLayer,
  feederRoutes,
  identitiesLayer,
  identityChangesLayer,
  identityRoutes,
  offlineAlertsRoutes,
  openIdentityRoutes,
  transferRoutes,
} from "../../../identities/server.ts";
import { channelRoutes, channelsLayer } from "../../../channels/server.ts";
import {
  deactivationOffersLayer,
  inboxLayer,
  inboxRoutes,
  nudgesLayer,
  offlineAlertsLayer,
} from "../../../inbox/server.ts";
import {
  hostSessionWakesLayer,
  liveRoutes,
  mentionTriggersLayer,
  presenceLayer,
  scheduledMessageRoutes,
  scheduledMessagesLayer,
  triggerChangesLayer,
} from "./live-routes.ts";
import { messageRoutes, messagesLayer, reactionsLayer, readReceiptsLayer } from "../../../messages/server.ts";
import {
  webhookCommandChangesLayer,
  webhookCommandRoutes,
  webhookCommandsLayer,
} from "../../../webhook-commands/server.ts";
import { Layer } from "effect";
import type { Route } from "../../../http/server.ts";

type NeedsOf<Routes> = Routes extends readonly Route<infer Needs>[] ? Needs : never;

type RouteNeeds =
  | NeedsOf<typeof identityRoutes>
  | NeedsOf<typeof displayNameRoutes>
  | NeedsOf<typeof descriptionRoutes>
  | NeedsOf<typeof avatarRoutes>
  | NeedsOf<typeof agentSessionOwnerRoutes>
  | NeedsOf<typeof channelRoutes>
  | NeedsOf<typeof messageRoutes>
  | NeedsOf<typeof agentSessionRoutes>
  | NeedsOf<typeof hostSessionRoutes>
  | NeedsOf<typeof hostSessionAskRoutes>
  | NeedsOf<typeof hostTerminalRoutes>
  | NeedsOf<typeof inboxRoutes>
  | NeedsOf<typeof liveRoutes>
  | NeedsOf<typeof webhookCommandRoutes>
  | NeedsOf<typeof scheduledMessageRoutes>;

type OpenNeeds = NeedsOf<typeof openIdentityRoutes> | NeedsOf<typeof openJoinRequestRoutes>;

export const routes: readonly Route<RouteNeeds>[] = [
  ...identityRoutes,
  ...displayNameRoutes,
  ...descriptionRoutes,
  ...avatarRoutes,
  ...transferRoutes,
  ...feederRoutes,
  ...offlineAlertsRoutes,
  ...deactivationRoutes,
  ...deletionRoutes,
  ...channelRoutes,
  ...messageRoutes,
  ...agentSessionRoutes,
  ...agentSessionOwnerRoutes,
  ...hostSessionRoutes,
  ...hostSessionAskRoutes,
  ...hostTerminalRoutes,
  ...joinRequestRoutes,
  ...joinCodeRoutes,
  ...inboxRoutes,
  ...liveRoutes,
  ...webhookCommandRoutes,
  ...scheduledMessageRoutes,
];

export const openRoutes: readonly Route<OpenNeeds>[] = [
  ...openIdentityRoutes,
  ...openJoinRequestRoutes,
  ...openJoinCodeRoutes,
];

export const domainLayers = Layer.mergeAll(
  identitiesLayer,
  displayNamesLayer,
  channelsLayer,
  inboxLayer,
  nudgesLayer,
  webhookCommandsLayer,
  limitsLayer,
  addressLimitLayer,
  presenceLayer,
  scheduledMessagesLayer,
  hostSessionsLayer,
  hostSessionAsksLayer,
  hostTerminalsLayer,
).pipe(
  Layer.provideMerge(Layer.mergeAll(messagesLayer, agentSessionsLayer, deactivationOffersLayer, offlineAlertsLayer)),
  Layer.provideMerge(
    Layer.mergeAll(
      identityChangesLayer,
      webhookCommandChangesLayer,
      readReceiptsLayer,
      reactionsLayer,
      triggerChangesLayer,
    ),
  ),
  (board) => Layer.provideMerge(mentionTriggersLayer, board),
  (board) => Layer.provideMerge(hostSessionWakesLayer, board),
);

export { BoardUrl, boardUrlLayer, triggerCallerLive } from "./live-routes.ts";
