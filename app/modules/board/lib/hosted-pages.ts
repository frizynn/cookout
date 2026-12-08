import type { HeldPage, HostedChange, HostedConfirming, HostedPageState } from "./hosted-page-state.ts";
import { heldPage, placeKey } from "./hosted-page-state.ts";
import type { AskClient } from "./host-session-reads.ts";
import type { HostSessionAnswer } from "../../agent-sessions/host-session-asks.ts";
import type { HostSessionPlace } from "./host-session-chat-state.ts";
import { refusedAs } from "./subscriptions-slice.ts";

interface HostedPagesStore {
  readonly subscribe: (place: HostSessionPlace) => (listener: () => void) => () => void;
  readonly snapshot: () => HostedPageState;
  readonly change: (change: HostedChange) => void;
  readonly read: (of: "memory" | "skill", name: string) => void;
  readonly closeFile: () => void;
  readonly confirm: (confirming: HostedConfirming) => void;
  readonly confirmed: () => void;
  readonly cancel: () => void;
  readonly edit: (name: string | null) => void;
  readonly refresh: () => void;
  readonly draft: (form: "avatar" | "file" | "name" | "settings" | "skill" | "task" | null) => void;
}

interface Paging {
  readonly client: AskClient;
  readonly held: HeldPage;
}

interface Reading {
  readonly of: "memory" | "skill";
  readonly name: string;
}

const NONE = 0;
const NEXT = 1;

function isFor(held: HeldPage, place: HostSessionPlace): boolean {
  return held.state().key === placeKey(place);
}

async function loadAt({ client, held }: Paging, place: HostSessionPlace): Promise<void> {
  try {
    const answer = await client.askHostSession(place, { kind: "page" });
    if (answer.kind === "page" && isFor(held, place)) {
      held.put({ loaded: true, page: answer.page, refusal: null });
    }
  } catch (error: unknown) {
    held.put({ loaded: true, refusal: refusedAs(error) });
  }
}

async function load(paging: Paging): Promise<void> {
  const live = paging.held.live();
  if (live !== null) {
    await loadAt(paging, live.place);
  }
}

async function readFile({ client, held }: Paging, { name, of }: Reading): Promise<void> {
  const live = held.live();
  if (live === null) {
    return;
  }
  try {
    const answer = await client.askHostSession(live.place, { file: name, kind: "read", of });
    if (answer.kind === "text") {
      held.put({ changeRefusal: null, file: { name, of, text: answer.text, version: answer.version ?? "" } });
    }
  } catch (error: unknown) {
    held.put({ changeRefusal: refusedAs(error) });
  }
}

async function reread(paging: Paging): Promise<void> {
  const { file } = paging.held.state();
  if (file !== null) {
    await readFile(paging, { name: file.name, of: file.of });
  }
}

interface Settling {
  readonly change: HostedChange;
  readonly answer: HostSessionAnswer;
}

async function settle(paging: Paging, { answer, change }: Settling): Promise<void> {
  const { held } = paging;
  if (answer.kind === "conflict") {
    held.put({ busy: false, conflict: { reason: answer.reason, yours: change.fields["text"] ?? "" } });
    await reread(paging);
    return;
  }
  await load(paging);
  held.put({
    busy: false,
    changed: held.state().changed + NEXT,
    conflict: null,
    drafting: null,
    editing: null,
    file: null,
  });
}

async function apply(paging: Paging, change: HostedChange): Promise<void> {
  const { client, held } = paging;
  const live = held.live();
  if (live === null) {
    return;
  }
  held.put({ busy: true, changeRefusal: null });
  try {
    const answer = await client.askHostSession(live.place, { ...change, kind: "change" });
    await settle(paging, { answer, change });
  } catch (error: unknown) {
    held.put({ busy: false, changeRefusal: refusedAs(error) });
  }
}

function subscriberOf(paging: Paging) {
  const { held } = paging;
  return (place: HostSessionPlace) =>
    (listener: () => void): (() => void) => {
      const current = held.live();
      let live = current;
      if (live === null || placeKey(live.place) !== placeKey(place)) {
        live = held.open(place);
        held.background(load(paging));
      }
      const opened = live;
      opened.listeners.add(listener);
      return () => {
        opened.listeners.delete(listener);
        if (opened.listeners.size === NONE && held.live() === opened) {
          held.close();
        }
      };
    };
}

function confirmedOf(paging: Paging): () => void {
  const { held } = paging;
  return () => {
    const { confirming } = held.state();
    held.put({ confirming: null });
    if (confirming !== null) {
      held.background(apply(paging, confirming.change));
    }
  };
}

function createHostedPages(client: AskClient): HostedPagesStore {
  const paging: Paging = { client, held: heldPage() };
  const { held } = paging;
  return {
    cancel: () => {
      held.put({ confirming: null });
    },
    change: (change) => {
      held.background(apply(paging, change));
    },
    closeFile: () => {
      held.put({ conflict: null, drafting: null, file: null });
    },
    confirm: (confirming) => {
      held.put({ confirming });
    },
    confirmed: confirmedOf(paging),
    draft: (form) => {
      held.put({ drafting: form, editing: null });
    },
    edit: (name) => {
      held.put({ drafting: null, editing: name });
    },
    read: (of, name) => {
      held.background(readFile(paging, { name, of }));
    },
    refresh: () => {
      if (held.live() !== null) {
        held.background(load(paging));
      }
    },
    snapshot: held.state,
    subscribe: subscriberOf(paging),
  };
}

export { createHostedPages, type HostedPagesStore };
