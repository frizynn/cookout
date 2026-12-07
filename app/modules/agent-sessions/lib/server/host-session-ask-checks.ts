import { Array as Arr, Effect, Option, Predicate } from "effect";
import type { HostSessionAnswer, HostSessionAsk } from "../../host-session-asks.ts";
import { HostSessions } from "./host-sessions.ts";
import type { Identity } from "../../../identities/index.ts";
import type { ListedHostSession } from "../../../presence/index.ts";
import type { Refusal } from "../../../http/index.ts";
import { Storage } from "../../../storage/server.ts";
import type { StorageUnavailable } from "../../../storage/server.ts";

const FORBIDDEN = 403;
const NOT_FOUND = 404;
const UNPROCESSABLE = 422;
const GATEWAY_TIMEOUT = 504;

const notFound: Refusal = {
  code: "host_session_not_found",
  message: "You don't have access to this session, or it no longer runs.",
  status: NOT_FOUND,
};

const unreachable: Refusal = {
  code: "host_unreachable",
  message: "The session's host didn't answer in time.",
  status: GATEWAY_TIMEOUT,
};

const noAgent: Refusal = {
  code: "agent_not_found",
  message: "Name an agent that exists.",
  status: UNPROCESSABLE,
};

const foreignPage: Refusal = {
  code: "foreign_origin",
  message: "A terminal opens only from this board's own pages.",
  status: FORBIDDEN,
};

const noStream: Refusal = {
  code: "host_terminal_not_found",
  message: "No terminal stream waits for you there.",
  status: NOT_FOUND,
};

const SCHEMES = ["http://", "https://"] as const;

interface Seeing {
  readonly caller: Identity;
  readonly params: Readonly<Record<string, string>>;
}

function sessionSeen({ caller, params }: Seeing): Effect.Effect<ListedHostSession, Refusal, HostSessions> {
  return Effect.gen(function* findSeenSession() {
    const hostSessions = yield* HostSessions;
    const seen = yield* hostSessions.listFor(caller);
    const found = Arr.findFirst(seen, (session) => session.host === params["host"] && session.id === params["session"]);
    if (Option.isNone(found)) {
      return yield* Effect.fail(notFound);
    }
    return found.value;
  });
}

function registrable(ask: HostSessionAsk): Effect.Effect<void, Refusal | StorageUnavailable, Storage> {
  if (ask.kind !== "register") {
    return Effect.void;
  }
  return Effect.gen(function* findAgent() {
    const storage = yield* Storage;
    const agent = yield* storage.findIdentityByName(ask.agent);
    if (Predicate.isUndefined(agent) || agent.kind !== "agent") {
      return yield* Effect.fail(noAgent);
    }
    return yield* Effect.void;
  });
}

function displayNameOf(caller: Identity): Effect.Effect<string> {
  return Effect.succeed(caller.displayName ?? caller.name);
}

function askAnswered(answer: Option.Option<HostSessionAnswer>): Effect.Effect<HostSessionAnswer, Refusal> {
  if (Option.isNone(answer)) {
    return Effect.fail(unreachable);
  }
  if (answer.value.kind === "refused") {
    return Effect.fail({ code: "host_session_refused", message: answer.value.reason, status: UNPROCESSABLE });
  }
  return Effect.succeed(answer.value);
}

function refuseUnless(allowed: boolean, refusal: Refusal): Effect.Effect<void, Refusal> {
  if (allowed) {
    return Effect.void;
  }
  return Effect.fail(refusal);
}

function sameSite(headers: Readonly<Record<string, string | undefined>>): Effect.Effect<void, Refusal> {
  const origin = headers["origin"] ?? "";
  const own = Arr.map(SCHEMES, (scheme) => `${scheme}${headers["host"] ?? ""}`);
  return refuseUnless(origin === "" || Arr.contains(own, origin), foreignPage);
}

function streamClaimable(waiting: boolean): Effect.Effect<void, Refusal> {
  return refuseUnless(waiting, noStream);
}

export { askAnswered, displayNameOf, registrable, sameSite, sessionSeen, streamClaimable };
