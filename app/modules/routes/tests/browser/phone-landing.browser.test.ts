import { PHONE_USE, logInOnPhone } from "./phone.ts";
import { adminClient, newIdentity } from "./people.ts";
import { expect, test } from "@playwright/test";
import { inPane, inSidebar, inTopBar } from "./regions.ts";
import { unique } from "./names.ts";

const NONE = 0;
const MESSAGE_BOX = { exact: true, name: "Message" } as const;

function pageScrollTop(): number {
  return globalThis.scrollY;
}

test.use(PHONE_USE);

function typingFocused(): boolean {
  const focused = globalThis.document.activeElement;
  return focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement;
}

test("on a phone the login page opens no keyboard by itself", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { exact: true, name: "Log in" })).toBeVisible();
  expect([await page.evaluate(typingFocused), await page.evaluate(pageScrollTop)]).toStrictEqual([false, NONE]);
});

test("on a phone opening a channel lands on its title, not in the message box", async ({ page }) => {
  const channel = unique("browser-phone-landing");
  await adminClient().createChannel({ name: channel });
  const reader = await newIdentity({ kind: "human", name: unique("browser-phone-landing-reader") });
  await reader.client.subscribe(channel);
  await logInOnPhone({ page, token: reader.token });
  await inTopBar(page).getByRole("button", { exact: true, name: "Open the sidebar" }).tap();
  await inSidebar(page)
    .getByRole("link", { exact: true, name: `#${channel}` })
    .tap();

  await expect(inPane(page).getByRole("heading", { exact: true, level: 1, name: `#${channel}` })).toBeFocused();
  await expect(inPane(page).getByRole("textbox", MESSAGE_BOX)).not.toBeFocused();
  expect(await page.evaluate(pageScrollTop)).toBe(NONE);
});
