import type { CookoutClient, InboxAlert } from "../../sdk/index.ts";
import { adminClient, newIdentity } from "./identities.ts";
import { alertRaised, inboxCounts, inboxOfOwnerWithWatchingAgent } from "./owned-agent.ts";
import { doneRows, doneTexts, openDone } from "./done-tab.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { OwnedAgent } from "./owned-agent.ts";
import { inPane } from "./regions.ts";
import { isOfflineAlert } from "../../inbox/index.ts";

const ONE_ROW = 1;
const TWO_ROWS = 2;

function failingMarkRead(owner: CookoutClient): CookoutClient {
  return {
    ...owner,
    markOfflineAlertRead: async () => {
      await Promise.resolve();
      throw new Error("refused");
    },
  };
}

async function mentionRead(open: OwnedAgent, poster: CookoutClient, channel: string): Promise<void> {
  await adminClient().createChannel({ name: channel });
  const { message } = await poster.createMessage({ channel, text: `@web-alert-order ${channel}` });
  await open.owner.ack(message.id);
}

async function alertRead(open: OwnedAgent): Promise<void> {
  await alertRaised(open);
  const { alerts } = await open.owner.inbox();
  await Promise.all(
    alerts.map(async ({ id }) => {
      await open.owner.markOfflineAlertRead(id);
    }),
  );
}

async function doneInNeedsYou(): Promise<ReturnType<typeof inboxCounts>> {
  fireEvent.click(within(screen.getByRole("list", { name: "Needs you" })).getByRole("button", { name: "Done" }));
  await screen.findByText("Nothing open");
  return inboxCounts();
}

function doneWith(row: string): number {
  return doneTexts().filter((text) => text.includes(row)).length;
}

function readOffline(alerts: readonly InboxAlert[]): number {
  return alerts.filter((alert) => alert.read && isOfflineAlert(alert)).length;
}

function earlierShown(): readonly string[] {
  const shown: string[] = [];
  for (const item of doneRows()) {
    const [said = ""] = /went offline|web-alert-order-(?:older|newer)/u.exec(item.textContent) ?? [];
    if (said !== "") {
      shown.push(said);
    }
  }
  return shown;
}

async function raisedTwiceAndBack(open: OwnedAgent): Promise<void> {
  await alertRaised(open);
  await open.watchAgain();
  await open.bringer.revokeAgentSession(open.agent);
  await inPane().findByText(/^2 alerts, /u);
  await open.watchAgain();
}

it("an offline-alert event adds a Needs you row and raises the sidebar count, and Done clears both and lists it in Done", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const open = await inboxOfOwnerWithWatchingAgent({ owner: "web-alert-owner" });
  await alertRaised(open);
  const raised = inboxCounts();
  const counts = await doneInNeedsYou();
  await openDone();
  await waitFor(() => {
    expect(doneWith(open.row)).toBe(ONE_ROW);
  });

  expect([raised, counts, doneWith(open.row)]).toStrictEqual([["1 for you"], [], ONE_ROW]);

  await waitFor(async () => {
    await expect(open.owner.inbox()).resolves.toMatchObject({ alerts: [] });
  });
  await open.close();
});

it("two alerts alike group into one Needs you row that says how many and when, and its Done marks every alert read", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const open = await inboxOfOwnerWithWatchingAgent({ owner: "web-alert-back" });
  await raisedTwiceAndBack(open);
  const needsYou = screen.getByRole("list", { name: "Needs you" });

  expect(within(needsYou).getAllByRole("button", { name: "Done" })).toHaveLength(ONE_ROW);

  fireEvent.click(within(needsYou).getByRole("button", { name: "Done" }));
  await screen.findByText("Nothing open");
  await waitFor(async () => {
    const { alerts } = await open.owner.inboxHistory();

    expect(readOffline(alerts)).toBe(TWO_ROWS);
  });
  await open.close();
});

it("an alert stays unread in the inbox when marking it read is refused", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const open = await inboxOfOwnerWithWatchingAgent({ client: failingMarkRead, owner: "web-alert-refused" });
  await alertRaised(open);
  fireEvent.click(within(screen.getByRole("list", { name: "Needs you" })).getByRole("button", { name: "Done" }));
  await waitFor(async () => {
    await expect(open.owner.inbox()).resolves.toMatchObject({ alerts: [{ read: false }] });
  });

  expect(inPane().getByText(open.row)).toBeDefined();

  await open.close();
});

it("done with only a read alert lists it and doesn't say nothing is done", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const open = await inboxOfOwnerWithWatchingAgent({ owner: "web-alert-only-read" });
  await alertRead(open);
  await openDone();
  await within(screen.getByRole("region", { name: "Done" })).findByText(open.row);

  expect(screen.queryByText("Nothing done in the last 30 days.")).toBeNull();

  await open.close();
});

it("a read alert sits among the Done rows by when each was done, between a mention done after it and one done before", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const open = await inboxOfOwnerWithWatchingAgent({ owner: "web-alert-order" });
  const poster = await newIdentity({ kind: "agent", name: "web-alert-order-poster" });
  await mentionRead(open, poster.client, "web-alert-order-older");
  await alertRead(open);
  await mentionRead(open, poster.client, "web-alert-order-newer");
  await openDone();

  await waitFor(() => {
    expect(earlierShown()).toStrictEqual(["web-alert-order-newer", "went offline", "web-alert-order-older"]);
  });

  await open.close();
});
