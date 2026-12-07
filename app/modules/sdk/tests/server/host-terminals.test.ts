import { Array as Arr, Effect, Option, Predicate, Schema, String as Str } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";
import type { HttpClientError, HttpServerError } from "effect/http";
import { TestCookout, answer, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import { NodeSocket } from "@effect/platform-node";
import type { ReportHostSessionsRequest } from "../../../agent-sessions/host-sessions.ts";
import type { Scope } from "effect";
import { Socket } from "effect/socket";
import { isHostSessionId } from "../../../agent-sessions/host-sessions.ts";

type HostSession = ReportHostSessionsRequest["sessions"][number];

const HUMAN = { kind: "human" } as const;
const NOT_FOUND = 404;
const FORBIDDEN = 403;
const BAD_REQUEST = 400;
const HOST = "box-1";
const TWO = 2;
const ONE_AT_A_TIME = { concurrency: 1 } as const;
const READY = '{"type":"ready","writable":true}';
const RESIZE = '{"type":"resize","cols":80,"rows":24}';
const decoder = new TextDecoder();
const encoder = new TextEncoder();

const ADAS: HostSession = {
  id: Option.getOrThrow(Option.liftPredicate("t1", isHostSessionId)),
  name: "shop",
  owner: "ada",
  state: "working",
};

const board = Effect.gen(function* boardWithAdasSession() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", HUMAN);
  const bob = yield* cookout.createIdentity("bob", HUMAN);
  const reporter = yield* cookout.createIdentity("host-reporter", { owner: "admin" });
  const helper = yield* cookout.createIdentity("helper", { owner: "ada" });
  yield* answer(() => reporter.client.reportHostSessions(HOST, { sessions: [ADAS] }));
  return { ada, bob, cookout, helper, reporter };
});

const AttachSchema = Schema.Struct({
  cols: Schema.Finite,
  kind: Schema.String,
  rows: Schema.Finite,
  stream: Schema.String,
});

const CollectedAskSchema = Schema.Struct({ ask: AttachSchema, from: Schema.String, session: Schema.String });

const CollectedSchema = Schema.Struct({ asks: Schema.Array(CollectedAskSchema) });

type Collected = typeof CollectedSchema.Type;

type CallFailure = HttpClientError.HttpClientError | HttpServerError.HttpServerError | Schema.SchemaError;

interface Dialing {
  readonly url: string;
  readonly token: string;
}

interface Asking extends Dialing {
  readonly origin: string;
}

interface Ends {
  readonly reader: Socket.Reader;
  readonly writer: Socket.Writer;
}

interface Hearing {
  readonly reader: Socket.Reader;
  readonly count: number;
}

interface Sized {
  readonly url: string;
  readonly cols: number;
}

function terminalAt({ cols, url }: Sized): string {
  return `${url}/v1/host-sessions/${HOST}/t1/terminal?cols=${cols}&rows=24`;
}

function endsOf({ token, url }: Dialing): Effect.Effect<Ends, Socket.SocketError, Scope.Scope> {
  return Effect.gen(function* dialTerminal() {
    const socket = yield* Socket.makeWebSocket(Str.replace("http", "ws")(url), {
      headers: { authorization: `Bearer ${token}` },
    }).pipe(Effect.provide(NodeSocket.layerWebSocketConstructor));
    const reader = yield* socket.reader;
    const writer = yield* socket.writer;
    return { reader, writer };
  });
}

function shown(frame: Uint8Array | string): string {
  if (Predicate.isString(frame)) {
    return frame;
  }
  return `bytes:${decoder.decode(frame)}`;
}

function heard({ count, reader }: Hearing): Effect.Effect<readonly string[], Socket.SocketError> {
  return Effect.flatMap(reader.pull, (frames) => {
    const now = Arr.map(frames, shown);
    if (now.length >= count) {
      return Effect.succeed(now);
    }
    return Effect.map(heard({ count: count - now.length, reader }), (later) => [...now, ...later]);
  });
}

function statusOf({ origin, token, url }: Asking): Effect.Effect<number, CallFailure, HttpClient.HttpClient> {
  return HttpClientRequest.get(url).pipe(
    HttpClientRequest.setHeaders({ authorization: `Bearer ${token}`, origin }),
    HttpClient.execute,
    Effect.map((response) => response.status),
  );
}

function streamAsked({ token, url }: Dialing): Effect.Effect<Collected, CallFailure, HttpClient.HttpClient> {
  return HttpClientRequest.get(`${url}/v1/host-sessions/${HOST}/asks`).pipe(
    HttpClientRequest.setHeader("authorization", `Bearer ${token}`),
    HttpClient.execute,
    Effect.flatMap(HttpClientResponse.schemaBodyJson(CollectedSchema)),
  );
}

function claimAt(url: string, { asks }: Collected): string {
  const stream = Option.match(Arr.head(asks), { onNone: () => "", onSome: ({ ask }) => ask.stream });
  return `${url}/v1/host-terminals/${stream}`;
}

it.effect("the session's owner and its host's reporter are joined, and bytes and sizes go both ways", () =>
  Effect.gen(function* joinedStream() {
    const on = yield* board;
    const viewer = yield* endsOf({ token: on.ada.token, url: terminalAt({ cols: 100, url: on.cookout.url }) });
    const collected = yield* streamAsked({ token: on.reporter.token, url: on.cookout.url });
    const host = yield* endsOf({ token: on.reporter.token, url: claimAt(on.cookout.url, collected) });
    yield* Effect.all([host.writer.write(READY), host.writer.write(encoder.encode("$ "))], ONE_AT_A_TIME);
    const toViewer = yield* heard({ count: TWO, reader: viewer.reader });
    yield* Effect.all([viewer.writer.write(encoder.encode("ls\r")), viewer.writer.write(RESIZE)], ONE_AT_A_TIME);
    const toHost = yield* heard({ count: TWO, reader: host.reader });

    expect({ collected, toHost, toViewer }).toMatchObject({
      collected: {
        asks: [{ ask: { cols: 100, kind: "attach", rows: 24 }, from: "ada", session: "t1" }],
      },
      toHost: ["bytes:ls\r", RESIZE],
      toViewer: [READY, "bytes:$ "],
    });
  }).pipe(Effect.scoped, Effect.provide([testCookout(), FetchHttpClient.layer])),
);

it.effect(
  "someone who doesn't own the session, another reporter, another site's page and a size out of range are refused before any upgrade",
  () =>
    Effect.gen(function* refusedStreams() {
      const on = yield* board;
      const terminal = terminalAt({ cols: 80, url: on.cookout.url });
      const byBob = yield* statusOf({ origin: "", token: on.bob.token, url: terminal });
      const fromElsewhere = yield* statusOf({ origin: "https://evil.example", token: on.ada.token, url: terminal });
      const tooWide = yield* statusOf({
        origin: "",
        token: on.ada.token,
        url: terminalAt({ cols: 5000, url: on.cookout.url }),
      });
      yield* endsOf({ token: on.ada.token, url: terminal });
      const collected = yield* streamAsked({ token: on.reporter.token, url: on.cookout.url });
      const byHelper = yield* statusOf({ origin: "", token: on.helper.token, url: claimAt(on.cookout.url, collected) });
      const byAda = yield* statusOf({ origin: "", token: on.ada.token, url: claimAt(on.cookout.url, collected) });

      expect([byBob, fromElsewhere, tooWide, byHelper, byAda]).toStrictEqual([
        NOT_FOUND,
        FORBIDDEN,
        BAD_REQUEST,
        NOT_FOUND,
        NOT_FOUND,
      ]);
    }).pipe(Effect.scoped, Effect.provide([testCookout(), FetchHttpClient.layer])),
);
