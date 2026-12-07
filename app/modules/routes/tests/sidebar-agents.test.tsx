import { adminClient, newIdentity } from "./identities.ts";
import { expect, it, onTestFinished } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { inSidebar } from "./regions.ts";
import { openAt } from "./render.tsx";
import { storageKeys } from "../../browser-storage/index.ts";
import { testAgentDisplayName } from "../../testing/index.ts";

const NONE = 0;

async function agentsShown(): Promise<void> {
  onTestFinished(() => {
    globalThis.localStorage.removeItem(storageKeys.sidebarTab);
  });
  fireEvent.click(await inSidebar().findByRole("button", { name: "Bots" }));
}

async function agentLink(agent: string): Promise<HTMLElement> {
  const link = await inSidebar().findByRole("link", { name: new RegExp(`^${testAgentDisplayName(agent)}, `, "u") });
  return link;
}

async function groupOf(agent: string): Promise<string | null> {
  const link = await agentLink(agent);
  const list = link.closest("ul");
  if (list === null) {
    return null;
  }
  return list.getAttribute("aria-label");
}

async function stateOf(agent: string): Promise<string> {
  const link = await agentLink(agent);
  const text = link.textContent;
  return ["Wakes on mention", "Online", "Offline"].find((state) => text.includes(state)) ?? "";
}

async function agentsInThreeStates(): Promise<void> {
  const watching = await newIdentity({ kind: "agent", name: "web-side-agents-live", owner: "admin" });
  const runner = await newIdentity({ kind: "agent", name: "web-side-agents-wakes", owner: "admin" });
  await newIdentity({ kind: "agent", name: "web-side-agents-off", owner: "admin" });
  const live = await watching.client.watch();
  onTestFinished(live.close);
  const asleep = await runner.client.watch({ runner: true });
  onTestFinished(asleep.close);
}

async function profileOpenedFrom(agent: string): Promise<boolean> {
  fireEvent.click(await agentLink(agent));
  const profile = await screen.findByRole("complementary", { name: "Profile" });
  return within(profile).queryAllByText(new RegExp(agent, "u")).length > NONE;
}

it("the sidebar's Bots tab lists the active agents with the bots of their owner, each with its presence, linking to its profile", {
  timeout: 10_000,
}, async () => {
  expect.hasAssertions();

  await agentsInThreeStates();
  const close = openAt({ client: adminClient(), hash: "#/" });
  await agentsShown();

  await expect(
    Promise.all([groupOf("web-side-agents-live"), groupOf("web-side-agents-wakes"), groupOf("web-side-agents-off")]),
  ).resolves.toStrictEqual(["My bots", "My bots", "My bots"]);
  await expect(
    Promise.all([stateOf("web-side-agents-live"), stateOf("web-side-agents-wakes"), stateOf("web-side-agents-off")]),
  ).resolves.toStrictEqual(["Online", "Wakes on mention", "Offline"]);
  await expect(profileOpenedFrom("web-side-agents-off")).resolves.toBe(true);

  close();
});

it("the sidebar keeps the chosen tab on the next load, with the Inbox link on both tabs", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const close = openAt({ client: adminClient(), hash: "#/" });
  await agentsShown();
  const inboxOnAgents = inSidebar().queryByRole("link", { name: /^Inbox/u }) !== null;
  close();
  const reopened = openAt({ client: adminClient(), hash: "#/people" });
  const agents = await inSidebar().findByRole("button", { name: "Bots" });

  expect([
    inboxOnAgents,
    agents.getAttribute("aria-pressed"),
    inSidebar().queryByRole("list", { name: "Channels" }),
  ]).toStrictEqual([true, "true", null]);

  reopened();
});

function marked(): readonly string[] {
  const tabs = inSidebar().getByRole("group", { name: "Show in the sidebar" });
  const names: string[] = [];
  for (const tab of within(tabs).getAllByRole("button")) {
    names.push(`${tab.textContent.replace(/\d+.*$/u, "").trim()}: ${String(tab.getAttribute("aria-pressed"))}`);
  }
  const inbox = inSidebar().getByRole("link", { name: /^Inbox/u });
  names.push(`Inbox: ${String(inbox.getAttribute("aria-current"))}`);
  return names;
}

it("the Inbox icon link is the current page on the Inbox while the tabs keep the list chosen before", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const close = openAt({ client: adminClient(), hash: "#/people" });
  await agentsShown();
  globalThis.location.hash = "#/inbox";
  await inSidebar().findByRole("link", { current: "page", name: /^Inbox/u });
  const onInbox = marked();
  globalThis.location.hash = "#/people";
  await inSidebar().findByRole("link", { current: false, name: /^Inbox/u });

  expect([onInbox, marked()]).toStrictEqual([
    ["Channels: false", "Sessions: false", "Bots: true", "Inbox: page"],
    ["Channels: false", "Sessions: false", "Bots: true", "Inbox: false"],
  ]);

  close();
});
