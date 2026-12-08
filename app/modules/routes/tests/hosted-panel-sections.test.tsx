import { NOTES, changes, hostedPanel } from "./hosted-answering.ts";
import { expect, it } from "vitest";
import { fireEvent, waitFor, within } from "@testing-library/react";
import { inHostedPanel } from "./regions.ts";
import { newIdentity } from "./identities.ts";

function askBeforeWithBothTools(): void {
  const form = within(document.body);
  fireEvent.click(form.getByRole("radio", { name: /Ask first/u }));
  fireEvent.click(form.getByRole("checkbox", { name: /Read the code/u }));
  fireEvent.click(form.getByRole("checkbox", { name: /Crear tickets/u }));
}

it("a bot's permissions save only once changed, count what it does alone, and send the level, tools and computer", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel({ agent: "web-hosted-permissions", section: "permissions" });
  const form = within(await within(document.body).findByRole("form", { name: "Permissions" }));
  const save = form.getByRole("button", { name: "Save" });
  const before = save.hasAttribute("disabled");
  askBeforeWithBothTools();

  expect([before, save.hasAttribute("disabled"), form.getByText("on its own").textContent]).toStrictEqual([
    true,
    false,
    "1on its own",
  ]);

  fireEvent.click(save);
  await waitFor(() => {
    expect(changes(asked)).toContainEqual(
      expect.objectContaining({
        action: "permissions",
        fields: { computer: "none", level: "ask", tools: "git,tracker" },
      }),
    );
  });
});

it("after Save, a bot's permissions show what was saved, not the page from before", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel({ agent: "web-hosted-permissions-saved", section: "permissions" });
  const form = within(await within(document.body).findByRole("form", { name: "Permissions" }));
  askBeforeWithBothTools();
  fireEvent.click(form.getByRole("button", { name: "Save" }));

  await waitFor(() => {
    const shown = within(within(document.body).getByRole("form", { name: "Permissions" }));

    expect([
      asked.slice(asked.findIndex((ask) => ask["kind"] === "change")).some((ask) => ask["kind"] === "page"),
      shown.queryByRole("radio", { checked: true, name: /Ask first/u }) !== null,
      shown.queryByRole("checkbox", { checked: true, name: /Read the code/u }) !== null,
      shown.queryByRole("checkbox", { checked: true, name: /Crear tickets/u }) !== null,
    ]).toStrictEqual([true, true, true, true]);
  });
});

it("a bot's memory file opens in the panel and saves its text, version and whether every bot reads it", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel({ agent: "web-hosted-memory", section: "memory" });
  fireEvent.click(await within(document.body).findByRole("button", { name: "Open NOTES.md" }));
  const form = within(await within(document.body).findByRole("form", { name: "Edit NOTES.md" }));
  fireEvent.click(form.getByRole("checkbox", { name: /Every bot reads it/u }));
  fireEvent.click(form.getByRole("button", { name: "Save" }));

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(
      expect.objectContaining({
        action: "memory-write",
        fields: { shared: "yes", text: NOTES, version: "v1" },
        target: "NOTES.md",
      }),
    );
  });
});

it("a catalog skill's switch turns it on for the bot", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel({ agent: "web-hosted-skills", section: "skills" });
  fireEvent.click(await within(document.body).findByRole("switch", { name: "Plain words" }));

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "skill-add", target: "plain" }));
  });
});

const CARD = "Overview";

async function renamed(text: string): Promise<void> {
  fireEvent.click(await inHostedPanel(CARD).findByRole("button", { name: "Edit name" }));
  const form = within(inHostedPanel(CARD).getByRole("form", { name: "Bot name" }));
  fireEvent.change(form.getByRole("textbox"), { target: { value: text } });
  fireEvent.click(form.getByRole("button", { name: "Save" }));
}

async function pictured(face: string): Promise<void> {
  fireEvent.click(await inHostedPanel(CARD).findByRole("button", { name: "Edit picture" }));
  const faces = within(await inHostedPanel(CARD).findByRole("form", { name: "Bot picture" }));
  fireEvent.click(faces.getByRole("radio", { name: face }));
  fireEvent.click(faces.getByRole("button", { name: "Save" }));
}

it("a bot's owner changes its name where it stands and its picture from the pencils in its card", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel({ agent: "web-hosted-head", section: "card" });
  await renamed("Eco nuevo");
  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "edit", fields: { name: "Eco nuevo" } }));
  });
  await pictured("Ana");

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "edit", fields: { avatar: "Ana" } }));
  });
});

it("a person who neither owns the bot nor is an admin sees no pencil on its picture or name", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const viewer = await newIdentity({ kind: "human", name: "web-hosted-head-viewer" });
  await hostedPanel({ agent: "web-hosted-head-other", section: "card", viewer: viewer.client });
  const panel = inHostedPanel(CARD);
  await panel.findByRole("button", { name: "Pause" });

  expect([
    panel.queryByRole("button", { name: "Edit name" }),
    panel.queryByRole("button", { name: "Edit picture" }),
  ]).toStrictEqual([null, null]);
});
