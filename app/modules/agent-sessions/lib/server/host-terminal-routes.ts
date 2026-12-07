import { HttpServerRequest, HttpServerResponse } from "effect/http";
import { displayNameOf, sameSite, sessionSeen, streamClaimable } from "./host-session-ask-checks.ts";
import { hostTerminalClaimPath, hostTerminalPath } from "../../host-terminals.ts";
import { Caller } from "../../../identities/server.ts";
import { Effect } from "effect";
import { HostSessionAsks } from "./host-session-asks.ts";
import type { HostSessions } from "./host-sessions.ts";
import { HostTerminalSizeQuerySchema } from "./host-session-ask-wire.ts";
import { HostTerminals } from "./host-terminals.ts";
import type { Route } from "../../../http/server.ts";

type Needs = Caller | HostSessions | HostSessionAsks | HostTerminals;

const PATH_BASE = "http://cookout.invalid";
const ALL_ERRORS = { errors: "all" } as const;

function searchOf(url: string): HttpServerRequest.ParsedSearchParams["Service"] {
  return HttpServerRequest.searchParamsFromURL(new URL(url, PATH_BASE));
}

const sizeAsked = Effect.flatMap(HttpServerRequest.HttpServerRequest, (request) =>
  HttpServerRequest.schemaSearchParams(HostTerminalSizeQuerySchema, ALL_ERRORS).pipe(
    Effect.provideService(HttpServerRequest.ParsedSearchParams, searchOf(request.url)),
  ),
);

const viewRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* viewHostTerminalRoute() {
      const caller = yield* Caller;
      const session = yield* sessionSeen({ caller, params });
      const request = yield* HttpServerRequest.HttpServerRequest;
      yield* sameSite(request.headers);
      const size = yield* sizeAsked;
      const viewer = yield* request.upgrade;
      const asks = yield* HostSessionAsks;
      const terminals = yield* HostTerminals;
      yield* terminals.view({
        reporter: session.reportedBy,
        size,
        tell: (attach) =>
          Effect.flatMap(displayNameOf(caller), (fromName) =>
            asks.tell({
              ask: { ask: { ...attach, kind: "attach" }, from: caller.name, fromName, session: session.id },
              host: session.host,
              reporter: session.reportedBy,
            }),
          ),
        viewer,
      });
      return HttpServerResponse.empty();
    }).pipe(Effect.interruptible),
  method: "GET",
  path: hostTerminalPath,
};

const claimRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* claimHostTerminalRoute() {
      const caller = yield* Caller;
      const claiming = { reporter: caller.name, stream: String(params["stream"]) };
      const terminals = yield* HostTerminals;
      yield* Effect.flatMap(terminals.claimable(claiming), streamClaimable);
      const request = yield* HttpServerRequest.HttpServerRequest;
      const socket = yield* request.upgrade;
      yield* terminals.claim({ claiming, socket });
      return HttpServerResponse.empty();
    }).pipe(Effect.interruptible),
  method: "GET",
  path: hostTerminalClaimPath,
};

export const hostTerminalRoutes: readonly Route<Needs>[] = [viewRoute, claimRoute];
