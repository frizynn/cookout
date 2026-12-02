import { adminClient, newIdentity } from "./identities.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { inChannelDetails as inDetails, inPane } from "./regions.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { openAt } from "./render.tsx";
import { testAgentDisplayName } from "../../testing/index.ts";

const DETAILS = "Channel details";

async function detailsOpened(channel: string, client: CookoutClient = adminClient()): Promise<() => void> {
  const close = openAt({ client, hash: `#/channels/${channel}` });
  fireEvent.click(await inPane().findByRole("button", { name: DETAILS }));
  await screen.findByRole("complementary", { name: DETAILS });
  return close;
}

function tabNames(): string {
  return inDetails().getByRole("group", { name: "Channel details tabs" }).textContent;
}

async function detailsClosed(): Promise<boolean> {
  fireEvent.click(inPane().getByRole("button", { name: DETAILS }));
  await waitFor(() => {
    expect(screen.queryByRole("complementary", { name: DETAILS })).toBeNull();
  });
  return true;
}

async function activityHeading(): Promise<string> {
  fireEvent.click(inDetails().getByRole("button", { name: "Activity" }));
  const heading = await inDetails().findByRole("heading", { name: "Scheduled messages" });
  return heading.tagName;
}

async function saved(): Promise<void> {
  fireEvent.click(await inDetails().findByRole("button", { name: "Save" }));
  await waitFor(() => {
    expect(inDetails().queryByRole("button", { name: "Save" })).toBeNull();
  });
}

async function ownedChannel(name: string): Promise<void> {
  await newIdentity({ kind: "agent", name: `${name}-bot`, owner: "admin" });
  await adminClient().createChannel({ name });
  await adminClient().createMessage({ channel: name, text: "hello" });
  await adminClient().setChannelRouting(name, { owner: `${name}-bot` });
}

async function ownerPicked(agent: string): Promise<void> {
  fireEvent.click(inDetails().getByRole("button", { name: "Settings" }));
  fireEvent.click(await inDetails().findByRole("button", { name: "Owner: No one" }));
  const list = await screen.findByRole("dialog", { name: "Owner" });
  fireEvent.click(within(list).getByRole("button", { name: `${testAgentDisplayName(agent)}@${agent}` }));
}

async function switchedOn(): Promise<string | null> {
  fireEvent.click(await inDetails().findByRole("button", { name: "Settings" }));
  const subscribed = await inDetails().findByRole("switch", { name: "Subscribed" });
  const before = subscribed.getAttribute("aria-checked");
  fireEvent.click(subscribed);
  await waitFor(() => {
    expect(subscribed.getAttribute("aria-checked")).toBe("true");
  });
  return before;
}

it("a channel's Channel details button opens a panel with Overview, Settings and Activity tabs, and closes it", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await adminClient().createChannel({ description: "Where the panel opens.", name: "web-panel-tabs" });
  const close = await detailsOpened("web-panel-tabs");
  const tabs = tabNames();
  const described = await inDetails().findByText(/Where the panel opens\./u);

  const heading = await activityHeading();

  await expect(detailsClosed()).resolves.toBe(true);
  expect([tabs, described.tagName, heading]).toStrictEqual(["OverviewSettingsActivity", "SPAN", "H3"]);

  close();
});

it("an admin picks who answers in Overview and Save keeps it as the channel's owner", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  await ownedChannel("web-panel-owner");
  const close = await detailsOpened("web-panel-owner");
  fireEvent.click(await inDetails().findByRole("radio", { name: /^No one/u }));
  await saved();
  const { channel } = await adminClient().getChannel("web-panel-owner");

  expect(channel).not.toHaveProperty("owner");

  close();
});

it("an admin picks the owner in Settings from every agent and saves it", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  await newIdentity({ kind: "agent", name: "web-panel-pick-bot", owner: "admin" });
  await adminClient().createChannel({ name: "web-panel-pick" });
  const close = await detailsOpened("web-panel-pick");
  await ownerPicked("web-panel-pick-bot");
  await saved();
  await inPane().findByText("Owner @web-panel-pick-bot");

  await expect(adminClient().getChannel("web-panel-pick")).resolves.toMatchObject({
    channel: { owner: "web-panel-pick-bot" },
  });

  close();
});

it("the Subscribed switch in Settings subscribes a member, who has no Edit agent limits", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const { client } = await newIdentity({ kind: "human", name: "web-panel-subscriber" });
  await adminClient().createChannel({ name: "web-panel-subscribe" });
  const close = await detailsOpened("web-panel-subscribe", client);
  const before = await switchedOn();
  const { channels } = await client.listSubscribedChannels();

  expect(channels).toContainEqual(expect.objectContaining({ name: "web-panel-subscribe" }));
  expect([before, inDetails().queryByRole("button", { name: "Edit agent limits" })]).toStrictEqual(["false", null]);

  close();
});
