import type { Locator, Page } from "@playwright/test";
import { adminClient, newIdentity } from "./people.ts";
import { test as base, expect } from "@playwright/test";
import { inProfile, showProfileTab } from "./regions.ts";
import { logInToChannels } from "./login.ts";
import { probeFixtures } from "./probe.ts";
import { unique } from "./names.ts";

const test = base.extend(probeFixtures);

interface Admin {
  readonly name: string;
  readonly token: string;
}

async function newAdmin(): Promise<Admin> {
  const name = unique("browser-field-escape-admin");
  const { token } = await newIdentity({ kind: "human", name });
  await adminClient().makeAdmin(name);
  return { name, token };
}

interface Picker {
  readonly field: Locator;
  readonly heir: string;
}

async function transferFieldOfAgent(page: Page): Promise<Picker> {
  const owner = unique("browser-field-escape-owner");
  const agent = unique("browser-field-escape-bot");
  await newIdentity({ kind: "human", name: owner });
  await newIdentity({ kind: "agent", name: agent, owner });
  const admin = await newAdmin();
  await logInToChannels({ page, token: admin.token, url: `/#/people/${agent}` });
  await showProfileTab({ name: "Overview", page });
  const field = inProfile(page)
    .getByRole("form", { exact: true, name: `Transfer @${agent}` })
    .getByRole("combobox", { exact: true, name: "New owner" });
  return { field, heir: admin.name };
}

test("the first Escape in the profile's Transfer picker leaves it with the pick kept, and the second closes the panel", async ({
  page,
}) => {
  const { field, heir } = await transferFieldOfAgent(page);
  await field.selectOption(heir);

  await field.press("Escape");

  await expect(inProfile(page)).toBeFocused();
  await expect(field).toHaveValue(heir);

  await page.keyboard.press("Escape");

  await expect(inProfile(page)).toBeHidden();
});
