import {
  AnswerHostSessionAskResponseSchema,
  CollectHostSessionAsksResponseSchema,
  HostSessionAnswerSchema,
  HostSessionAskSchema,
} from "./host-session-ask-wire.ts";
import { HttpServerRequest, HttpServerResponse } from "effect/http";
import { askAnswered, displayNameOf, registrable, sessionSeen } from "./host-session-ask-checks.ts";
import {
  hostSessionAnswerPath,
  hostSessionAsksPath,
  hostSessionCollectPath,
  isHostSessionAskId,
} from "../../host-session-asks.ts";
import { Caller } from "../../../identities/server.ts";
import { Effect } from "effect";
import { HostSessionAsks } from "./host-session-asks.ts";
import type { HostSessions } from "./host-sessions.ts";
import type { Route } from "../../../http/server.ts";
import type { Storage } from "../../../storage/server.ts";

type Needs = Caller | Storage | HostSessions | HostSessionAsks;

const ALL_ERRORS = { errors: "all" } as const;

const askRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* askHostSessionRoute() {
      const caller = yield* Caller;
      const session = yield* sessionSeen({ caller, params });
      const ask = yield* HttpServerRequest.schemaBodyJson(HostSessionAskSchema, ALL_ERRORS);
      yield* registrable(ask);
      const asks = yield* HostSessionAsks;
      const fromName = yield* displayNameOf(caller);
      const answer = yield* asks.ask({
        ask: { ask, from: caller.name, fromName, session: session.id },
        host: session.host,
        reporter: session.reportedBy,
      });
      const given = yield* askAnswered(answer);
      return yield* HttpServerResponse.schemaJson(HostSessionAnswerSchema)(given);
    }),
  method: "POST",
  path: hostSessionAsksPath,
};

const collectRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* collectHostSessionAsksRoute() {
      const caller = yield* Caller;
      const asks = yield* HostSessionAsks;
      const collected = yield* asks.collect({ host: String(params["host"]), reporter: caller.name });
      return yield* HttpServerResponse.schemaJson(CollectHostSessionAsksResponseSchema)({ asks: collected });
    }),
  method: "GET",
  path: hostSessionCollectPath,
};

const answerRoute: Route<Needs> = {
  handle: (params) =>
    Effect.gen(function* answerHostSessionAskRoute() {
      const caller = yield* Caller;
      const answer = yield* HttpServerRequest.schemaBodyJson(HostSessionAnswerSchema, ALL_ERRORS);
      const asks = yield* HostSessionAsks;
      const id = String(params["ask"]);
      const answered = isHostSessionAskId(id) && (yield* asks.answer({ answer, id, reporter: caller.name }));
      return yield* HttpServerResponse.schemaJson(AnswerHostSessionAskResponseSchema)({ answered });
    }),
  method: "PUT",
  path: hostSessionAnswerPath,
};

export const hostSessionAskRoutes: readonly Route<Needs>[] = [askRoute, collectRoute, answerRoute];
