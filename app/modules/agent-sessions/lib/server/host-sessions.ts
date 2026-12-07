import { Array as Arr, Context, DateTime, Duration, Effect, Layer, Order, PubSub, Ref } from "effect";
import type { Identity, IdentityName } from "../../../identities/index.ts";
import type { ReportHostSessionsResponse, ReportedHostSession } from "../../host-sessions.ts";
import type { IsoTime } from "../../../time/index.ts";
import type { ListedHostSession } from "../../../presence/index.ts";
import type { Scope } from "effect";
import { hostSessionsLifetimeSeconds } from "../../host-sessions.ts";
import { isoTimeOf } from "../../../time/server.ts";

interface HostReport {
  readonly host: string;
  readonly reportedBy: IdentityName;
  readonly reportedAt: IsoTime;
  readonly sessions: readonly ReportedHostSession[];
}

interface Report {
  readonly host: string;
  readonly reporter: IdentityName;
  readonly sessions: readonly ReportedHostSession[];
}

interface HostSessionsService {
  readonly report: (report: Report) => Effect.Effect<ReportHostSessionsResponse>;
  readonly listFor: (caller: Identity) => Effect.Effect<readonly ListedHostSession[]>;
  readonly changed: Effect.Effect<PubSub.Subscription<true>, never, Scope.Scope>;
  readonly linked: Effect.Effect<readonly ListedHostSession[]>;
}

class HostSessions extends Context.Service<HostSessions, HostSessionsService>()(
  "@ai-hero/cookout/agent-sessions/lib/server/host-sessions/HostSessions",
) {}

const SEPARATOR = "\n";

function keyOf(host: string, reporter: IdentityName): string {
  return `${reporter}${SEPARATOR}${host}`;
}

function listedOf(report: HostReport): readonly ListedHostSession[] {
  return Arr.map(report.sessions, (session) => ({
    ...session,
    host: report.host,
    reportedAt: report.reportedAt,
    reportedBy: report.reportedBy,
  }));
}

function seenBy(caller: Identity, session: ListedHostSession): boolean {
  if (caller.admin) {
    return true;
  }
  if (caller.kind === "agent") {
    return session.reportedBy === caller.name;
  }
  return session.owner === caller.name || session.team === true;
}

const byHostThenName: Order.Order<ListedHostSession> = Order.combine(
  Order.mapInput(Order.String, (session: ListedHostSession) => session.host),
  Order.mapInput(Order.String, (session: ListedHostSession) => session.name),
);

const FIELDS = [
  "id",
  "name",
  "folder",
  "owner",
  "state",
  "sessionUrl",
  "group",
  "agent",
  "kind",
  "team",
  "avatar",
  "description",
  "paused",
  "notices",
  "posted",
] as const;

function sameSession(first: ReportedHostSession, second: ReportedHostSession): boolean {
  return Arr.every(FIELDS, (field) => first[field] === second[field]);
}

function sameSessions(before: HostReport | null, sessions: readonly ReportedHostSession[]): boolean {
  if (before === null || before.sessions.length !== sessions.length) {
    return false;
  }
  return Arr.every(Arr.zipWith(before.sessions, sessions, sameSession), (same) => same);
}

function visibleTo(caller: Identity, reports: ReadonlyMap<string, HostReport>): readonly ListedHostSession[] {
  const listed = Arr.flatMap([...reports.values()], listedOf);
  return Arr.sort(
    Arr.filter(listed, (session) => seenBy(caller, session)),
    byHostThenName,
  );
}

const LIFETIME = Duration.seconds(hostSessionsLifetimeSeconds);

const hostSessionsLayer: Layer.Layer<HostSessions> = Layer.effect(
  HostSessions,
  Effect.gen(function* openHostSessions() {
    const scope = yield* Effect.scope;
    const reports = yield* Ref.make<ReadonlyMap<string, HostReport>>(new Map());
    const hub = yield* PubSub.unbounded<true>();
    function lapse(key: string, held: HostReport): Effect.Effect<void> {
      return Effect.gen(function* lapseReport() {
        yield* Effect.sleep(LIFETIME);
        const current = (yield* Ref.get(reports)).get(key) ?? null;
        if (current !== held) {
          return;
        }
        yield* Ref.update(reports, (all) => {
          const left = new Map(all);
          left.delete(key);
          return left;
        });
        yield* PubSub.publish(hub, true);
      });
    }
    function report({ host, reporter, sessions }: Report): Effect.Effect<ReportHostSessionsResponse> {
      return Effect.gen(function* storeReport() {
        const now = yield* DateTime.now;
        const key = keyOf(host, reporter);
        const held: HostReport = { host, reportedAt: isoTimeOf(now), reportedBy: reporter, sessions };
        const before = (yield* Ref.get(reports)).get(key) ?? null;
        yield* Ref.update(reports, (all) => new Map(all).set(key, held));
        yield* Effect.forkIn(lapse(key, held), scope);
        yield* Effect.when(PubSub.publish(hub, true), Effect.succeed(!sameSessions(before, sessions)));
        return { expiresAt: isoTimeOf(DateTime.addDuration(now, LIFETIME)), host, sessions: sessions.length };
      });
    }
    function listFor(caller: Identity): Effect.Effect<readonly ListedHostSession[]> {
      return Effect.map(Ref.get(reports), (all) => visibleTo(caller, all));
    }
    const linked = Effect.map(Ref.get(reports), (all) =>
      Arr.filter(Arr.flatMap([...all.values()], listedOf), (session) => typeof session.agent === "string"),
    );
    return { changed: PubSub.subscribe(hub), linked, listFor, report };
  }),
);

export { HostSessions, hostSessionsLayer };
