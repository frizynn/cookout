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
  let { before, settled } = state;
  if (!state.loaded) {
    before = beforeOf(answer);
    settled = answer.entries.map((entry) => entry.id);
  }
  held.put({
    before,
    entries: merged(state.entries, answer.entries),
    loaded: true,
    refusal: null,
    settings: answer.settings ?? {},
    settled,
    status: answer.status ?? {},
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

function startReading({ client, held, tab }: ReadingTab): void {
  const reading = { client, held };
  const live = reading.held.live();
  if (live === null || live.timers.has(tab) || tab !== "chat") {
    return;
  }
  const { place } = live;
  reading.held.background(readTranscript({ ...reading, place }));
  live.timers.set(
    tab,
    globalThis.setInterval(() => {
      reading.held.background(readTranscript({ ...reading, place }));
    }, TRANSCRIPT_EVERY),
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
