import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

const SPECIAL = /[$()*+.?[\\\]^{|}]/gu;
const NONE = 0;

interface Labelled {
  readonly page: Page;
  readonly label: string;
}

interface ProfileTabShown {
  readonly page: Page;
  readonly name: "Activity" | "Overview";
}

interface Saying {
  readonly page: Page;
  readonly start: string;
}

export function inSidebar(page: Page): Locator {
  return page.getByRole("navigation", { exact: true, name: "Sidebar" });
}

export function sidebarLink({ label, page }: Labelled): Locator {
  return inSidebar(page)
    .getByRole("link")
    .filter({ has: page.getByText(label, { exact: true }) });
}

export function inboxLink(page: Page): Locator {
  return inSidebar(page).locator('a[href="#/inbox"][aria-label^="Inbox"]');
}

export function inPane(page: Page): Locator {
  return page.getByRole("main");
}

export function inThread(page: Page): Locator {
  return page.getByRole("complementary", { exact: true, name: "Thread" });
}

export function inConversation(page: Page): Locator {
  return page.getByRole("complementary", { exact: true, name: "Conversation" });
}

export function inProfile(page: Page): Locator {
  return page.getByRole("complementary", { exact: true, name: "Profile" });
}

export async function showProfileTab({ name, page }: ProfileTabShown): Promise<void> {
  const tabs = inProfile(page).getByRole("group", { exact: true, name: "Profile tabs" });

  await expect(inProfile(page).getByRole("heading").first()).toBeVisible();

  if ((await tabs.count()) > NONE) {
    await tabs.getByRole("button", { exact: true, name }).click();
  }
}

export function inTopBar(page: Page): Locator {
  return page.getByRole("banner", { exact: true, name: "Top bar" });
}

export function inDialog(page: Page): Locator {
  return page.getByRole("alertdialog");
}

export function alertSaying({ page, start }: Saying): Locator {
  return page.getByRole("alert").filter({ hasText: new RegExp(`^${start.replaceAll(SPECIAL, String.raw`\$&`)}`, "u") });
}
