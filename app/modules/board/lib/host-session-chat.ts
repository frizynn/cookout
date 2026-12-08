import type { ChatClient, Opening, PromptAnswer, Sending, SessionRegistration } from "./host-session-sends.ts";
import type { HostSessionChatState, HostSessionPlace, Tab } from "./host-session-chat-state.ts";
import { answerPrompt, deliver, loadTemplates, openTerminal, register, stopTurn } from "./host-session-sends.ts";
import { heldChat, keyOf } from "./host-session-chat-state.ts";
import { readOlder, startReading } from "./host-session-reads.ts";

interface HostSessionChatStore {
  readonly subscribe: (place: HostSessionPlace, tab: Tab) => (listener: () => void) => () => void;
  readonly snapshot: () => HostSessionChatState;
  readonly older: () => void;
  readonly send: (text: string, working: boolean, images: readonly Blob[]) => void;
  readonly cancel: () => void;
  readonly retry: (drop: boolean) => void;
  readonly answer: (reply: PromptAnswer) => void;
  readonly register: (registration: SessionRegistration) => void;
  readonly open: (opening: Pick<Opening, "template" | "task">) => void;
  readonly stop: () => void;
}

const NONE = 0;

function subscriberOf(sending: Sending) {
  const { held } = sending;
  return (place: HostSessionPlace, tab: Tab) =>
    (listener: () => void): (() => void) => {
      const current = held.live();
      let live = current;
      if (live === null || keyOf(live.place) !== keyOf(place)) {
        live = held.open(place);
      }
      const opened = live;
      opened.listeners.add(listener);
      startReading({ ...sending, tab: "chat" });
      held.background(loadTemplates(sending));
      startReading({ ...sending, tab });
      return () => {
        opened.listeners.delete(listener);
        if (opened.listeners.size === NONE && held.live() === opened) {
          held.close();
        }
      };
    };
}

function createHostSessionChat(client: ChatClient): HostSessionChatStore {
  const sending: Sending = { client, held: heldChat() };
  const { held } = sending;
  return {
    answer: (reply) => {
      held.background(answerPrompt({ ...sending, reply }));
    },
    cancel: () => {
      held.put({ pending: null, pendingImages: [] });
    },
    older: () => {
      held.background(readOlder(sending));
    },
    open: (opening) => {
      held.background(openTerminal({ ...sending, ...opening }));
    },
    register: (registration) => {
      held.background(register({ ...sending, registration }));
    },
    retry: (drop) => {
      const { outgoing } = held.state();
      if (outgoing === null || !outgoing.failed) {
        return;
      }
      if (drop) {
        held.put({ outgoing: null, sendRefusal: null });
        return;
      }
      held.background(deliver({ ...sending, images: outgoing.images, text: outgoing.text }));
    },
    send: (text, working, images) => {
      if (working && held.state().pending !== text) {
        held.put({ pending: text, pendingImages: images });
        return;
      }
      held.background(deliver({ ...sending, images, text }));
    },
    snapshot: held.state,
    stop: () => {
      held.background(stopTurn(sending));
    },
    subscribe: subscriberOf(sending),
  };
}

export { createHostSessionChat, type HostSessionChatStore };
