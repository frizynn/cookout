import { Array as Arr, Effect, Predicate } from "effect";
import type { Identity, IdentityName } from "../../../identities/index.ts";
import type { Refusal } from "../../../http/index.ts";
import type { ReportedHostSession } from "../../host-sessions.ts";
import { Storage } from "../../../storage/server.ts";
import type { StorageUnavailable } from "../../../storage/server.ts";

const FORBIDDEN = 403;
const BAD_REQUEST = 400;

const notOwner: Refusal = {
  code: "not_owner",
  message: "Only an admin, or an agent an admin owns, reports sessions that belong to someone else.",
  status: FORBIDDEN,
};

const badHost: Refusal = {
  code: "invalid_request",
  message: "Name the host in 1-253 characters.",
  status: BAD_REQUEST,
};

const HOST_LENGTH = { maximum: 253, minimum: 1 } as const;

function isHost(host: string): boolean {
  return host.length >= HOST_LENGTH.minimum && host.length <= HOST_LENGTH.maximum;
}

function hostOf(params: Readonly<Record<string, string>>): Effect.Effect<string, Refusal> {
  return Effect.filterOrFail(Effect.succeed(String(params["host"])), isHost, () => badHost);
}

function defaultOwner(caller: Identity): Effect.Effect<IdentityName | null, StorageUnavailable, Storage> {
  if (caller.admin) {
    return Effect.succeed(null);
  }
  if (caller.kind === "human") {
    return Effect.succeed(caller.name);
  }
  return Effect.gen(function* ownerOfAgent() {
    const storage = yield* Storage;
    const owner = yield* storage.findIdentityByName(caller.owner);
    if (Predicate.isNotUndefined(owner) && owner.admin) {
      return null;
    }
    return caller.owner;
  });
}

interface Owned {
  readonly owner: IdentityName | null;
  readonly sessions: readonly ReportedHostSession[];
}

function ownedBy({ owner, sessions }: Owned): Effect.Effect<readonly ReportedHostSession[], Refusal> {
  if (owner === null) {
    return Effect.succeed(sessions);
  }
  if (Arr.some(sessions, (session) => "owner" in session && session.owner !== owner)) {
    return Effect.fail(notOwner);
  }
  return Effect.succeed(Arr.map(sessions, (session) => ({ ...session, owner })));
}

export { defaultOwner, hostOf, ownedBy };
