import { inPane } from "./regions.ts";
import { within } from "@testing-library/react";

const DONE_HASH = "#/inbox-done";
const OPEN_HASH = "#/inbox";
const KEPT = /^Done items stay here for 30 days/u;
const OPEN_COUNTED = /^Open\s?\d+$/u;

async function openDone(): Promise<void> {
  globalThis.location.hash = DONE_HASH;
  await inPane().findByText(KEPT);
}

async function openOpen(): Promise<void> {
  globalThis.location.hash = OPEN_HASH;
  await inPane().findByRole("link", { name: OPEN_COUNTED });
}

function doneRows(): readonly HTMLElement[] {
  const feed = inPane().queryByRole("region", { name: "Done" });
  if (feed === null) {
    return [];
  }
  return within(feed).queryAllByRole("listitem");
}

function doneTexts(): readonly string[] {
  const texts: string[] = [];
  for (const row of doneRows()) {
    texts.push(row.textContent);
  }
  return texts;
}

function doneMessages(): readonly string[] {
  return doneTexts().filter((text) => text.startsWith("@"));
}

export { OPEN_COUNTED, doneMessages, doneRows, doneTexts, openDone, openOpen };
