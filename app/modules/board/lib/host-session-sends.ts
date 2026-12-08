import type { AskClient, Reading } from "./host-session-reads.ts";
import type { CookoutClient, IdentityName } from "../../sdk/index.ts";
import type { HostSessionAsk } from "../../agent-sessions/host-session-asks.ts";
import type { HostSessionPlace } from "./host-session-chat-state.ts";
import { readTranscript } from "./host-session-reads.ts";
import { refusedAs } from "./subscriptions-slice.ts";
import { sentImages } from "./sent-images.ts";

type ChatClient = AskClient & Pick<CookoutClient, "createIdentity" | "setDescription" | "transferAgent">;

interface Sending extends Reading {
  readonly client: ChatClient;
}

interface SendingText extends Sending {
  readonly text: string;
  readonly images: readonly Blob[];
}

interface Registering extends Sending {
  readonly registration: SessionRegistration;
}

interface SessionRegistration {
  readonly name: string;
  readonly displayName: string;
  readonly owner: string;
  readonly description: string;
}

const NEXT = 1;

const NONE = 0;

async function messageOf({ images, text }: Pick<SendingText, "images" | "text">): Promise<HostSessionAsk> {
  if (images.length === NONE) {
    return { kind: "message", text };
  }
  return { images: await sentImages(images), kind: "message", text };
}

async function sent({
  client,
  held,
  place,
  ...message
}: SendingText & { readonly place: HostSessionPlace }): Promise<void> {
  await client.askHostSession(place, await messageOf(message));
  held.put({ sending: false, sent: held.state().sent + NEXT });
  await readTranscript({ client, held, place });
  held.put({ outgoing: null });
}

async function deliver({ client, held, images, text }: SendingText): Promise<void> {
  const sending = { client, held };
  const live = sending.held.live();
  if (live === null) {
    return;
  }
  const outgoing = { images, text };
  sending.held.put({
    outgoing: { ...outgoing, failed: false },
    pending: null,
    pendingImages: [],
    sendRefusal: null,
    sending: true,
  });
  try {
    await sent({ ...sending, ...outgoing, place: live.place });
  } catch (error: unknown) {
    sending.held.put({ outgoing: { ...outgoing, failed: true }, sendRefusal: refusedAs(error), sending: false });
  }
}

type PromptAnswer = Extract<HostSessionAsk, { readonly kind: "answer" }>;

interface Answering extends Sending {
  readonly reply: PromptAnswer;
}

async function answerPrompt({ client, held, reply }: Answering): Promise<void> {
  const live = held.live();
  if (live === null) {
    return;
  }
  try {
    await client.askHostSession(live.place, reply);
    held.put({ sendRefusal: null, waiting: null });
    await readTranscript({ client, held, place: live.place });
  } catch (error: unknown) {
    held.put({ sendRefusal: refusedAs(error) });
  }
}

async function stopTurn({ client, held }: Sending): Promise<void> {
  const live = held.live();
  if (live === null) {
    return;
  }
  try {
    await client.askHostSession(live.place, { kind: "stop" });
    held.put({ sendRefusal: null });
    await readTranscript({ client, held, place: live.place });
  } catch (error: unknown) {
    held.put({ sendRefusal: refusedAs(error) });
  }
}

async function createdAgent({ client, registration }: Registering): Promise<IdentityName> {
  const { identity } = await client.createIdentity({
    displayName: registration.displayName,
    kind: "agent",
    name: registration.name,
  });
  if (registration.description !== "") {
    await client.setDescription(identity.name, registration.description);
  }
  if ("owner" in identity && identity.owner !== registration.owner) {
    await client.transferAgent(identity.name, registration.owner);
  }
  return identity.name;
}

async function register(registering: Registering): Promise<void> {
  const sending = registering;
  const live = sending.held.live();
  if (live === null) {
    return;
  }
  sending.held.put({ registerRefusal: null, registering: true });
  try {
    const agent = await createdAgent(registering);
    await sending.client.askHostSession(live.place, { agent, kind: "register" });
    sending.held.put({ registered: agent, registering: false });
  } catch (error: unknown) {
    sending.held.put({ registerRefusal: refusedAs(error), registering: false });
  }
}

interface Opening extends Sending {
  readonly template: string;
  readonly task: string;
}

async function loadTemplates(sending: Sending): Promise<void> {
  const live = sending.held.live();
  if (live === null || sending.held.state().templates !== null) {
    return;
  }
  try {
    const answer = await sending.client.askHostSession(live.place, { kind: "templates" });
    if (answer.kind === "templates") {
      sending.held.put({ templates: answer.templates });
    }
  } catch (error: unknown) {
    sending.held.put({ openRefusal: refusedAs(error), templates: [] });
  }
}

function runAsk({ task, template }: Pick<Opening, "task" | "template">): HostSessionAsk {
  if (task === "") {
    return { kind: "run", template };
  }
  return { kind: "run", task, template };
}

async function openTerminal({ client, held, task, template }: Opening): Promise<void> {
  const live = held.live();
  if (live === null) {
    return;
  }
  held.put({ openRefusal: null, opened: null, opening: true });
  try {
    const answer = await client.askHostSession(live.place, runAsk({ task, template }));
    if (answer.kind === "started") {
      held.put({ opened: answer.session, opening: false });
    }
  } catch (error: unknown) {
    held.put({ openRefusal: refusedAs(error), opening: false });
  }
}

export { type PromptAnswer, loadTemplates, openTerminal, type Opening };
export { answerPrompt, type ChatClient, deliver, register, type Sending, type SessionRegistration, stopTurn };
