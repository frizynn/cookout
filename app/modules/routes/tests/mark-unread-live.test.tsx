import type { CookoutClient, MessageId } from "../../sdk/index.ts";
import { doneTexts, openOpen } from "./done-tab.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { agentShown } from "./identities.ts";
import { messagesIn } from "./messages.ts";
import { openAt } from "./render.tsx";
import { subscribedReader } from "./inbox-reader.ts";
import { watched } from "./watched.ts";

interface ReadEverywhere {
  readonly reader: CookoutClient;
  readonly marked: readonly MessageId[];
}

interface Watching {
  readonly reader: CookoutClient;
  readonly close: () => Promise<void>;
  readonly marked: readonly MessageId[];
}

async function readEverywhere(channel: string): Promise<ReadEverywhere> {
  const { poster, reader } = await subscribedReader(channel, `${channel}-also`);
  const { message: parent } = await reader.createMessage({ channel, text: "Deploy?" });
  await poster.createMessage({ channel, replyTo: parent.id, text: "Noon" });
  const { message: one } = await poster.createMessage({ channel, text: "One" });
  const { message: two } = await poster.createMessage({ channel: `${channel}-also`, text: "Two" });
  await reader.ackAll(two.id);
  return { marked: [one.id, two.id], reader };
}

const SHOWN = ["One", "Two", "Noon"] as const;

function doneShown(): readonly string[] {
  return SHOWN.filter((text) => doneTexts().some((row) => row.endsWith(text)));
}

async function inboxWatched(channel: string): Promise<Watching> {
  const { marked, reader } = await readEverywhere(channel);
  const { live, stream } = watched(reader);
  const unmount = openAt({ client: reader, hash: "#/inbox-done", live });
  await waitFor(() => {
    expect(doneShown()).toHaveLength(SHOWN.length);
  });
  const events = await stream;
  return {
    close: async () => {
      unmount();
      await events.close();
    },
    marked,
    reader,
  };
}

function refusingMarkUnread(reader: CookoutClient): CookoutClient {
  return {
    ...reader,
    markUnread: async () => {
      await Promise.resolve();
      throw new Error("down");
    },
  };
}

it("messages another session marks unread leave this tab's Done list and are open again", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const { close, marked, reader } = await inboxWatched("web-mark-unread-live");
  const before = doneShown();

  await Promise.all(
    marked.map(async (id) => {
      await reader.markUnread(id);
    }),
  );
  await waitFor(() => {
    expect(doneShown()).toStrictEqual(["Noon"]);
  });
  const after = doneShown();
  await openOpen();
  await screen.findByRole("heading", { level: 2, name: "Updates 2" });

  expect([before, after]).toStrictEqual([["One", "Two", "Noon"], ["Noon"]]);

  await close();
});

it("a mark unread the server refuses closes the menu and leaves the messages read", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const channel = "web-mark-unread-down";
  const { poster, reader } = await subscribedReader(channel);
  await poster.createMessage({ channel, text: "Only" });
  const unmount = openAt({ client: refusingMarkUnread(reader), hash: `#/channels/${channel}` });
  await screen.findByText("Only");

  fireEvent.contextMenu(screen.getByText("Only"));
  fireEvent.click(await screen.findByRole("menuitem", { name: "Mark unread" }));

  expect([screen.queryAllByRole("menu"), await messagesIn("Messages")]).toStrictEqual([
    [],
    [`${agentShown(`${channel}-poster`)}agentOnly`],
  ]);

  unmount();
});
