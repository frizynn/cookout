import type { AskClient, Reading } from "./host-session-reads.ts";
import type { CookoutClient, IdentityName } from "../../sdk/index.ts";
import { readTranscript } from "./host-session-reads.ts";
import { refusedAs } from "./subscriptions-slice.ts";

type ChatClient = AskClient & Pick<CookoutClient, "createIdentity" | "setDescription" | "transferAgent">;

interface Sending extends Reading {
  readonly client: ChatClient;
}

interface SendingText extends Sending {
  readonly text: string;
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

async function deliver({ client, held, text }: SendingText): Promise<void> {
  const sending = { client, held };
  const live = sending.held.live();
  if (live === null) {
    return;
  }
  sending.held.put({ pending: null, sendRefusal: null, sending: true });
  try {
    await sending.client.askHostSession(live.place, { kind: "message", text });
    sending.held.put({ sending: false, sent: sending.held.state().sent + NEXT });
    sending.held.background(readTranscript({ ...sending, place: live.place }));
  } catch (error: unknown) {
    sending.held.put({ sendRefusal: refusedAs(error), sending: false });
  }
}

async function answerPrompt({ client, held, text: choice }: SendingText): Promise<void> {
  const sending = { client, held };
  const live = sending.held.live();
  if (live === null) {
    return;
  }
  try {
    await sending.client.askHostSession(live.place, { choice, kind: "answer" });
    sending.held.put({ sendRefusal: null, waiting: null });
  } catch (error: unknown) {
    sending.held.put({ sendRefusal: refusedAs(error) });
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

export { answerPrompt, type ChatClient, deliver, register, type Sending, type SessionRegistration };
