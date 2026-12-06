import type { Held, HostSessionPlace, Tab } from "./host-session-chat-state.ts";
import type { HostSessionAnswer, HostSessionEntry } from "../../agent-sessions/host-session-asks.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { keyOf } from "./host-session-chat-state.ts";
import { refusedAs } from "./subscriptions-slice.ts";

type AskClient = Pick<CookoutClient, "askHostSession">;

interface Reading {
  readonly client: AskClient;
  readonly held: Held;
}

interface ReadingAt extends Reading {
  readonly place: HostSessionPlace;
}

interface ReadingTab extends Reading {
  readonly tab: Tab;
}

const TRANSCRIPT_EVERY = 2000;
const SCREEN_EVERY = 1000;

function merged(held: readonly HostSessionEntry[], page: readonly HostSessionEntry[]): readonly HostSessionEntry[] {
  const known = new Set(held.map((entry) => entry.id));
  return [...held, ...page.filter((entry) => !known.has(entry.id))];
}

function olderMerged(
  held: readonly HostSessionEntry[],
  page: readonly HostSessionEntry[],
): readonly HostSessionEntry[] {
  const known = new Set(held.map((entry) => entry.id));
  return [...page.filter((entry) => !known.has(entry.id)), ...held];
}

type Transcript = Extract<HostSessionAnswer, { readonly kind: "transcript" }>;

function beforeOf(answer: Transcript): string | null {
  return answer.before ?? null;
}

function pageApplied({ held }: Reading, answer: Transcript): void {
  const state = held.state();
  let { before } = state;
  if (!state.loaded) {
    before = beforeOf(answer);
  }
  held.put({
    before,
    entries: merged(state.entries, answer.entries),
    loaded: true,
    refusal: null,
    waiting: answer.waiting ?? null,
  });
}

function isFor(reading: Reading, place: HostSessionPlace): boolean {
  return reading.held.state().key === keyOf(place);
}

async function readTranscript({ client, held, place }: ReadingAt): Promise<void> {
  const reading = { client, held };
  try {
    const answer = await reading.client.askHostSession(place, { kind: "transcript" });
    if (answer.kind === "transcript" && isFor(reading, place)) {
      pageApplied(reading, answer);
    }
  } catch (error: unknown) {
    reading.held.put({ loaded: true, refusal: refusedAs(error) });
  }
}

async function readScreen({ client, held, place }: ReadingAt): Promise<void> {
  const reading = { client, held };
  const answer = await reading.client.askHostSession(place, { kind: "screen" }).catch(() => null);
  if (answer === null) {
    return;
  }
  if (answer.kind === "screen" && isFor(reading, place)) {
    reading.held.put({ screen: answer.text });
  }
}

function readerOf(tab: Tab): typeof readTranscript {
  if (tab === "chat") {
    return readTranscript;
  }
  return readScreen;
}

function everyOf(tab: Tab): number {
  if (tab === "chat") {
    return TRANSCRIPT_EVERY;
  }
  return SCREEN_EVERY;
}

function startReading({ client, held, tab }: ReadingTab): void {
  const reading = { client, held };
  const live = reading.held.live();
  if (live === null || live.timers.has(tab)) {
    return;
  }
  const read = readerOf(tab);
  const { place } = live;
  reading.held.background(read({ ...reading, place }));
  live.timers.set(
    tab,
    globalThis.setInterval(() => {
      reading.held.background(read({ ...reading, place }));
    }, everyOf(tab)),
  );
}

async function readOlder(reading: Reading): Promise<void> {
  const live = reading.held.live();
  const { before } = reading.held.state();
  if (live === null || before === null) {
    return;
  }
  const answer = await reading.client.askHostSession(live.place, { before, kind: "transcript" });
  if (answer.kind === "transcript" && isFor(reading, live.place)) {
    reading.held.put({ before: beforeOf(answer), entries: olderMerged(reading.held.state().entries, answer.entries) });
  }
}

export { type AskClient, readOlder, type Reading, readTranscript, startReading };
