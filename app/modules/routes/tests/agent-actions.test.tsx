import { adminClient, clientWith, newIdentity } from "./identities.ts";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { inDialog, roleInProfileTab, showProfileTab, textInProfileTab } from "./regions.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { openAt } from "./render.tsx";
import { refusalOf } from "../../sdk/index.ts";

interface Crew {
  readonly human: CookoutClient;
  readonly aide: CookoutClient;
}

async function crewOf(prefix: string): Promise<Crew> {
  const human = await newIdentity({ kind: "human", name: `${prefix}-human` });
  const aide = await newIdentity({
    kind: "agent",
    name: `${prefix}-bot`,
    owner: `${prefix}-human`,
  });
  return { aide: aide.client, human: human.client };
}

async function openPeople(client: CookoutClient): Promise<() => void> {
  const close = openAt({ client, hash: "#/people" });
  await screen.findByRole("list", { name: "Identities" });
  return close;
}

async function agentCard(name: string): Promise<HTMLElement> {
  if (globalThis.location.hash !== `#/people/${name}`) {
    globalThis.location.hash = `#/people/${name}`;
  }
  const panel = await screen.findByRole("complementary", { name: "Profile" });
  await within(panel).findByRole("heading", {
    level: 3,
    name: new RegExp(`@${name}`, "u"),
  });
  return panel;
}

async function settingsOf(name: string): Promise<HTMLElement> {
  if (globalThis.location.hash !== `#/people/${name}`) {
    globalThis.location.hash = `#/people/${name}`;
  }
  const panel = await showProfileTab("Overview");
  return panel;
}

async function press(button: string): Promise<void> {
  const panel = await screen.findByRole("complementary", { name: "Profile" });
  fireEvent.click(await within(panel).findByRole("button", { name: button }));
}

async function confirmWith(button: string): Promise<void> {
  fireEvent.click(await inDialog().findByRole("button", { name: button }));
}

async function pressAndAnswer(button: string, answer: string): Promise<void> {
  await press(button);
  await confirmWith(answer);
}

async function refusalWith(client: CookoutClient): Promise<string> {
  try {
    await client.whoami();
    return "accepted";
  } catch (error: unknown) {
    return refusalOf(error).code;
  }
}

async function joinedSession(aide: CookoutClient, name: string): Promise<CookoutClient> {
  const { agentSessionToken } = await aide.join({ as: name, host: "laptop" });
  const session = clientWith(agentSessionToken);
  await session.whoami();
  return session;
}

async function rotateOn(name: string): Promise<HTMLElement | null> {
  const card = await settingsOf(name);
  await within(card).findByRole("button", { name: "+ New key" });
  return within(card).queryByRole("button", { name: "Rotate token" });
}

async function profileAs(client: CookoutClient, name: string): Promise<HTMLElement> {
  openAt({ client, hash: `#/people/${name}` });
  const panel = await screen.findByRole("complementary", { name: "Profile" });
  return panel;
}

async function pickIn(label: string, text: string): Promise<void> {
  const form = await screen.findByRole("form", { name: label });
  fireEvent.change(within(form).getByRole("combobox"), {
    target: { value: text },
  });
  fireEvent.click(within(form).getByRole("button", { name: "Transfer" }));
}

async function transferTo(name: string, owner: string): Promise<void> {
  await showProfileTab("Overview");
  await pickIn(`Transfer @${name}`, owner);
  await confirmWith(`Transfer to @${owner}`);
}

it("an agent's profile shows its live session to its owner, and Revoke ends it", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const { aide, human } = await crewOf("web-mine-session");
  const session = await joinedSession(aide, "web-mine-session-bot");
  const close = await openPeople(human);
  const card = await agentCard("web-mine-session-bot");
  const { textContent: before } = await within(card).findByText(/^Joined from laptop/u);
  await pressAndAnswer("Revoke session", "Revoke session");
  await within(card).findByText("No live session");

  expect([before, await refusalWith(session)]).toStrictEqual([
    expect.stringMatching(/^Joined from laptop · last used .+ · expires .+/u),
    "agent_session_revoked",
  ]);

  close();
});

it("an agent's profile offers its owner no Rotate token", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const { human } = await crewOf("web-mine-norotate");
  const close = await openPeople(human);

  await expect(rotateOn("web-mine-norotate-bot")).resolves.toBeNull();

  close();
});

it("deactivate asks first, naming the agent, then marks it deactivated", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const { aide, human } = await crewOf("web-mine-off");
  const close = await openPeople(human);
  await settingsOf("web-mine-off-bot");
  await press("Deactivate");
  const refusalBefore = await refusalWith(aide);
  await confirmWith("Deactivate @web-mine-off-bot");
  const { textContent: shown } = await textInProfileTab({ tab: "Overview", text: "Deactivated" });

  expect([refusalBefore, await refusalWith(aide), shown]).toStrictEqual(["accepted", "token_revoked", "Deactivated"]);

  close();
});

it("an admin transfers an agent to a person picked from a list, and its owner shows at once", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await crewOf("web-mine-move");
  await newIdentity({ kind: "human", name: "web-mine-move-grace" });
  await profileAs(adminClient(), "web-mine-move-bot");
  await transferTo("web-mine-move-bot", "web-mine-move-grace");
  await textInProfileTab({ tab: "Overview", text: "Agent · owned by web-mine-move-grace" });
  const form = await screen.findByRole("form", { name: "Transfer @web-mine-move-bot" });
  const human = within(form).queryByRole("option", { name: /web-mine-move-human/u });
  const grace = within(form).queryByRole("option", { name: /web-mine-move-grace/u });

  expect([human === null, grace === null]).toStrictEqual([false, true]);
});

it("on a profile, the owner gets the agent's actions without Transfer, and others get none", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const { human } = await crewOf("web-mine-who");
  const other = await newIdentity({
    kind: "human",
    name: "web-mine-who-other",
  });
  const ownerPanel = await profileAs(human, "web-mine-who-bot");
  await roleInProfileTab({ name: "Deactivate", role: "button", tab: "Overview" });
  const ownerForms = within(ownerPanel).queryAllByRole("form", {
    name: /^Transfer/u,
  });
  cleanup();
  const otherPanel = await profileAs(other.client, "web-mine-who-bot");
  await within(otherPanel).findByText(/owned by web-mine-who-human/u);

  await waitFor(() => {
    expect([ownerForms, within(otherPanel).queryAllByRole("button")]).toStrictEqual([[], []]);
  });
});

it("an agent reactivated from its profile shows no token: its owner makes it an agent key", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const { human } = await crewOf("web-mine-back");
  await human.deactivateIdentity("web-mine-back-bot");
  const close = await openPeople(human);
  const card = await settingsOf("web-mine-back-bot");
  await pressAndAnswer("Reactivate", "Reactivate @web-mine-back-bot");
  await within(card).findByRole("button", { name: "Deactivate" });

  expect(within(card).queryByLabelText("New Identity token")).toBeNull();

  close();
});

it("a session not yet used shows when it joined, and Cancel keeps the agent active", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const { aide, human } = await crewOf("web-mine-cancel");
  await aide.join({ as: "web-mine-cancel-bot" });
  const close = await openPeople(human);
  const { textContent: line } = await within(await agentCard("web-mine-cancel-bot")).findByText(/^Joined · /u);
  await showProfileTab("Overview");
  await pressAndAnswer("Deactivate", "Cancel");
  await roleInProfileTab({ name: "Deactivate", role: "button", tab: "Overview" });

  expect([line, screen.queryByRole("alertdialog"), await refusalWith(aide)]).toStrictEqual([
    expect.stringMatching(/^Joined · not used yet · expires .+/u),
    null,
    "accepted",
  ]);

  close();
});

it("a session list the server refuses shows no session and no Revoke", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const { human } = await crewOf("web-mine-unlisted");
  const refusing: CookoutClient = {
    ...human,
    listAgentSessions: async () => {
      await Promise.resolve();
      throw new Error("offline");
    },
  };
  const close = await openPeople(refusing);
  const card = await settingsOf("web-mine-unlisted-bot");
  await within(card).findByRole("button", { name: "Deactivate" });
  await roleInProfileTab({ name: /@web-mine-unlisted-bot/u, role: "heading", tab: "Overview" });

  expect([
    within(card).queryByText(/session/u),
    within(card).queryByRole("button", { name: "Revoke session" }),
  ]).toStrictEqual([null, null]);

  close();
});
