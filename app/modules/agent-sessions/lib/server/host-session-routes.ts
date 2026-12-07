import { Caller, announced } from "../../../identities/server.ts";
import { HttpServerRequest, HttpServerResponse } from "effect/http";
import {
  ListHostSessionsResponseSchema,
  ReportHostSessionsRequestSchema,
  ReportHostSessionsResponseSchema,
} from "./host-session-wire.ts";
import { defaultOwner, hostOf, ownedBy } from "./host-session-checks.ts";
import { hostSessionsPath, hostSessionsReportPath } from "../../host-sessions.ts";
import { Effect } from "effect";
import { HostSessions } from "./host-sessions.ts";
import type { Identity } from "../../../identities/index.ts";
import type { IdentityChanges } from "../../../identities/server.ts";
import type { ListHostSessionsResponse } from "../../host-sessions.ts";
import type { Route } from "../../../http/server.ts";
import { Storage } from "../../../storage/server.ts";
import type { StorageUnavailable } from "../../../storage/server.ts";

type Needs = Caller | Storage | HostSessions | IdentityChanges;

function markedReporter(caller: Identity): Effect.Effect<void, StorageUnavailable, Storage | IdentityChanges> {
  if (caller.kind !== "agent" || caller.hostReporter === true) {
    return Effect.void;
  }
  return Effect.gen(function* markReporter() {
    const storage = yield* Storage;
    const result = yield* storage.setHostReporter(caller.name, true);
    if (result.status === "set") {
      yield* announced(result.identity);
    }
  });
}

const ALL_ERRORS = { errors: "all" } as const;

const reportRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* reportHostSessionsRoute() {
      const host = yield* hostOf(params);
      const body = yield* HttpServerRequest.schemaBodyJson(ReportHostSessionsRequestSchema, ALL_ERRORS);
      const caller = yield* Caller;
      const owner = yield* defaultOwner(caller);
      const sessions = yield* ownedBy({ owner, sessions: body.sessions });
      const hostSessions = yield* HostSessions;
      const answer = yield* hostSessions.report({ host, reporter: caller.name, sessions });
      yield* markedReporter(caller);
      return yield* HttpServerResponse.schemaJson(ReportHostSessionsResponseSchema)(answer);
    }),
  method: "PUT",
  path: hostSessionsReportPath,
};

const listRoute: Route<Needs> = {
  handle: () =>
    Effect.gen(function* listHostSessionsRoute() {
      const caller = yield* Caller;
      const hostSessions = yield* HostSessions;
      const listed: ListHostSessionsResponse = { hostSessions: yield* hostSessions.listFor(caller) };
      return yield* HttpServerResponse.schemaJson(ListHostSessionsResponseSchema)(listed);
    }),
  method: "GET",
  path: hostSessionsPath,
};

export const hostSessionRoutes: readonly Route<Needs>[] = [reportRoute, listRoute];
