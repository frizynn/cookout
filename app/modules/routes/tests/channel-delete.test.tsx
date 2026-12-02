import { adminClient, newIdentity } from "./identities.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { inDialog, inSidebar } from "./regions.ts";
import { chose } from "./menus.ts";
import { openAt } from "./render.tsx";

async function channelLink(channel: string): Promise<HTMLElement> {
  const link = await inSidebar().findByRole("link", { name: new RegExp(`^#${channel}(?!-)`, "u") });
  return link;
}

async function menuLabels(channel: string): Promise<readonly string[]> {
  fireEvent.contextMenu(await channelLink(channel));
  const menu = await screen.findByRole("menu", { name: `#${channel} actions` });
  const labels: string[] = [];
  for (const item of within(menu).getAllByRole("menuitem")) {
    labels.push(item.textContent);
  }
  return labels;
}

async function lastMenuLabel(channel: string): Promise<string> {
  const labels = await menuLabels(channel);
  const [last = ""] = labels.toReversed();
  return last;
}

async function channelNames(): Promise<readonly string[]> {
  const { channels } = await adminClient().listChannels();
  return channels.map(({ name }) => name);
}

async function openedOn(channel: string): Promise<() => void> {
  await adminClient().createChannel({ name: channel });
  return openAt({ client: adminClient(), hash: `#/channels/${channel}` });
}

it("an admin deletes a channel from its sidebar menu after a confirmation, and leaves it for the Inbox", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const close = await openedOn("web-channel-delete");
  const last = await lastMenuLabel("web-channel-delete");
  await chose("Delete channel");
  const { textContent: asked } = await screen.findByRole("alertdialog", { name: "Delete #web-channel-delete?" });
  fireEvent.click(inDialog().getByRole("button", { name: "Delete channel" }));
  await waitFor(() => {
    expect(inSidebar().queryByRole("link", { name: /^#web-channel-delete(?!-)/u })).toBeNull();
  });

  expect([last, asked.includes("can't be undone"), globalThis.location.hash]).toStrictEqual([
    "Delete channel",
    true,
    "#/inbox",
  ]);
  await expect(channelNames()).resolves.not.toContain("web-channel-delete");

  close();
});

it("someone who isn't an admin gets no Delete channel in a channel's menu", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  await adminClient().createChannel({ name: "web-channel-keep" });
  const person = await newIdentity({ kind: "human", name: "web-channel-keep-human" });
  const close = openAt({ client: person.client, hash: "#/channels/web-channel-keep" });

  await expect(menuLabels("web-channel-keep")).resolves.not.toContain("Delete channel");
  await expect(channelNames()).resolves.toContain("web-channel-keep");

  close();
});
