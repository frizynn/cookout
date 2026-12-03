import type { BoardStore, IdentityCalls } from "../../board/index.ts";
import type { IdentityName, Refusal, SetTriggerRequest, Trigger, TriggerHeader } from "../../sdk/index.ts";
import { calledTrigger } from "../../board/index.ts";
import { listenersOf } from "./listeners.ts";
import { refusalOf } from "../../sdk/index.ts";

type Loaded = { readonly status: "loading" } | { readonly status: "loaded"; readonly trigger: Trigger | null };

type SaveState =
  | { readonly status: "idle" }
  | { readonly status: "saving" }
  | (Refusal & { readonly status: "failed" });

interface TriggerSnapshot {
  readonly loaded: Loaded;
  readonly url: string | null;
  readonly headers: string;
  readonly token: string;
  readonly save: SaveState;
}

interface TriggerSettings {
  readonly subscribe: (listener: () => void) => () => void;
  readonly snapshot: () => TriggerSnapshot;
  readonly editUrl: (url: string) => void;
  readonly editHeaders: (headers: string) => void;
  readonly editToken: (token: string) => void;
  readonly save: () => void;
  readonly clear: () => void;
  readonly discard: () => void;
}

interface TriggerOptions {
  readonly calls: Pick<IdentityCalls, "clearTrigger" | "readTrigger" | "setTrigger">;
  readonly store: Pick<BoardStore, "snapshot" | "subscribeShowing">;
  readonly name: IdentityName;
  readonly show: () => () => void;
}

type Hearing = (stopListening: () => void) => () => void;

const IDLE: SaveState = { status: "idle" };
const NO_HEADERS = "";
const NO_TOKEN = "";
const NAME_AND_VALUE = 2;

function headerOf(line: string): TriggerHeader {
  const [name = "", value = ""] = line.split(/:(?<value>.*)/su, NAME_AND_VALUE);
  return { name: name.trim(), value: value.trim() };
}

function headersOf(text: string): readonly TriggerHeader[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => headerOf(line));
}

type Edits = Pick<TriggerSnapshot, "headers" | "token" | "url">;

const NO_EDITS: Edits = { headers: NO_HEADERS, token: NO_TOKEN, url: null };

function keptEdits(current: TriggerSnapshot, edit: "kept" | "dropped"): Edits {
  if (edit === "kept") {
    return { headers: current.headers, token: current.token, url: current.url };
  }
  return NO_EDITS;
}

function savedUrl(loaded: Loaded): string {
  if (loaded.status === "loading" || loaded.trigger === null) {
    return "";
  }
  return loaded.trigger.url;
}

function editedTrigger(state: TriggerSnapshot): boolean {
  const url = state.url ?? savedUrl(state.loaded);
  return url !== savedUrl(state.loaded) || state.headers !== NO_HEADERS || state.token !== NO_TOKEN;
}

function requestOf(current: TriggerSnapshot): SetTriggerRequest {
  return { headers: headersOf(current.headers), token: current.token, url: current.url ?? savedUrl(current.loaded) };
}

async function cleared({ calls, name }: TriggerOptions): Promise<null> {
  await calls.clearTrigger(name);
  return null;
}

function hearingCalls({ name, store }: TriggerOptions, heard: (trigger: Trigger) => void): Hearing {
  const calledNow = calledTrigger(name);
  let called = calledNow(store.snapshot());
  function heardCall(): void {
    const latest = calledNow(store.snapshot());
    if (latest !== called && latest !== null) {
      called = latest;
      heard(latest);
    }
  }
  return (stopListening) => {
    const stopHearing = store.subscribeShowing("triggers")(heardCall);
    return () => {
      stopHearing();
      stopListening();
    };
  };
}

function createTriggerSettings(options: TriggerOptions): TriggerSettings {
  const { calls, name } = options;
  const listeners = listenersOf(options.show);
  let current: TriggerSnapshot = { ...NO_EDITS, loaded: { status: "loading" }, save: IDLE };
  let pending: Promise<void> | null = null;
  function publish(next: TriggerSnapshot): void {
    current = next;
    listeners.notify();
  }
  const hearCalls = hearingCalls(options, (trigger) => {
    publish({ ...current, loaded: { status: "loaded", trigger } });
  });

  async function sent(call: Promise<Trigger | null>, edit: "kept" | "dropped"): Promise<void> {
    publish({ ...current, save: { status: "saving" } });
    try {
      const trigger = await call;
      publish({ ...keptEdits(current, edit), loaded: { status: "loaded", trigger }, save: IDLE });
    } catch (error: unknown) {
      publish({ ...current, save: { ...refusalOf(error), status: "failed" } });
    }
  }

  return {
    clear: () => {
      pending = sent(cleared(options), "dropped");
    },
    discard: () => {
      publish({ ...current, ...NO_EDITS, save: IDLE });
    },
    editHeaders: (headers) => {
      publish({ ...current, headers });
    },
    editToken: (token) => {
      publish({ ...current, token });
    },
    editUrl: (url) => {
      publish({ ...current, url });
    },
    save: () => {
      pending = sent(calls.setTrigger(name, requestOf(current)), "dropped");
    },
    snapshot: () => current,
    subscribe: (listener) => {
      pending ??= sent(calls.readTrigger(name), "kept");
      return hearCalls(listeners.add(listener));
    },
  };
}

export { type TriggerSettings, type TriggerSnapshot, createTriggerSettings, editedTrigger, savedUrl };
