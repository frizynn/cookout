import { adminClient, newIdentity } from "./identities.ts";
import { screen, within } from "@testing-library/react";
import type { Answering } from "./answering.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import type { Live } from "../../testing/web.ts";
import { answering } from "./answering.ts";
import { openWithClockStopped } from "./clock.ts";
import { testAgentDisplayName } from "../../testing/index.ts";

interface InboxReader {
  readonly poster: CookoutClient;
  readonly reader: CookoutClient;
}

async function subscribe(reader: CookoutClient, channel: string): Promise<void> {
  await adminClient().createChannel({ name: channel });
  await reader.subscribe(channel);
}

async function subscribedReader(channel: string, ...others: readonly string[]): Promise<InboxReader> {
  const poster = await newIdentity({ kind: "agent", name: `${channel}-poster` });
  const reader = await newIdentity({ kind: "human", name: `${channel}-reader` });
  await Promise.all(
    [channel, ...others].map(async (name) => {
      await subscribe(reader.client, name);
    }),
  );
  return { poster: poster.client, reader: reader.client };
}

const UPDATES = "Updates";
const FOR_YOU = "For you";
const ACTIVITY = "Activity";
const FOR_YOU_WHY = ".text-mention-fg";

function isLevel(label: string): boolean {
  return label === FOR_YOU || label === ACTIVITY;
}

function itemsIn(label: string): readonly HTMLElement[] {
  const list = screen.queryByRole("list", { name: label });
  if (list === null) {
    return [];
  }
  return within(list).queryAllByRole("listitem");
}

function sectionRows(label: string): readonly HTMLElement[] {
  if (!isLevel(label)) {
    return itemsIn(label);
  }
  const forYou = label === FOR_YOU;
  const rows: HTMLElement[] = [];
  for (const row of itemsIn(UPDATES)) {
    if ((row.querySelector(FOR_YOU_WHY) !== null) === forYou) {
      rows.push(row);
    }
  }
  return rows;
}

const OWN_LOGIN = "New login from a login link";
const OWN_LINK_LOGIN = "You signed in with a login link";

function listedRows(label: string): readonly HTMLElement[] {
  const rows: HTMLElement[] = [];
  for (const row of sectionRows(label)) {
    if (!row.textContent.includes(OWN_LOGIN) && !row.textContent.includes(OWN_LINK_LOGIN)) {
      rows.push(row);
    }
  }
  return rows;
}

function rowsOf(label: string): readonly string[] {
  const rows: string[] = [];
  for (const row of listedRows(label)) {
    const [link = row] = within(row).getAllByRole("link");
    rows.push(`${link.getAttribute("href") ?? ""} ${row.textContent}`);
  }
  return rows;
}

interface InboxOpening {
  readonly author: string;
  readonly hash?: string;
  readonly live?: Live;
  readonly pageSize?: number;
  readonly reader: CookoutClient;
}

interface OpenedInbox {
  readonly answered: Answering["answered"];
  readonly unmount: () => void;
}

async function inboxOpened({ author, hash = "#/inbox", reader, ...opening }: InboxOpening): Promise<OpenedInbox> {
  const { answered, client } = answering(reader);
  const unmount = openWithClockStopped({ client, hash, ...opening });
  await Promise.all([answered("inbox"), answered("inboxHistory"), answered("listIdentities")]);
  await screen.findAllByText(testAgentDisplayName(author));
  return { answered, unmount };
}

export { type InboxReader, type OpenedInbox, inboxOpened, listedRows, rowsOf, sectionRows, subscribedReader };
export { doneTexts, openDone } from "./done-tab.ts";
