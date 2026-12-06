import type { Locator, Page } from "@playwright/test";
import { adminClient, newIdentity } from "./people.ts";
import { expect, test } from "@playwright/test";
import { inThread } from "./regions.ts";
import { logInToChannels } from "./login.ts";
import { unique } from "./names.ts";

const WIDE = { height: 900, width: 1400 };
const TITLE_LENGTH = 100;
const TWO_LINES = 2;
const LONG_TITLE = "A thread title long enough to run past the panel's header and keep going until it is cut ".padEnd(
  TITLE_LENGTH,
  "x",
);

interface HeadingFit {
  readonly lines: number;
  readonly covered: boolean;
  readonly truncated: boolean;
  readonly size: string;
  readonly weight: string;
}

interface MetaLook {
  readonly size: string;
  readonly font: string;
}

const HEADING = 'aside[aria-label="Thread"] header h2';
const META = `${HEADING} + p`;

const HEADER_CONTROLS = 'aside[aria-label="Thread"] header :is(button, a)';

interface Edges {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

async function edgesOf(locator: Locator): Promise<Edges | null> {
  const box = await locator.boundingBox();
  if (box === null) {
    return null;
  }
  return { bottom: box.y + box.height, left: box.x, right: box.x + box.width, top: box.y };
}

function overlaps(one: Edges, other: Edges): boolean {
  const across = one.left < other.right && other.left < one.right;
  return across && one.top < other.bottom && other.top < one.bottom;
}

async function headingCovered(page: Page): Promise<boolean> {
  const heading = await edgesOf(page.locator(HEADING));
  const controls = await page.locator(HEADER_CONTROLS).all();
  const boxes = await Promise.all(
    controls.map(async (control) => {
      const edges = await edgesOf(control);
      return edges;
    }),
  );
  let covered = heading === null;
  for (const box of boxes) {
    covered ||= heading !== null && box !== null && overlaps(box, heading);
  }
  return covered;
}

async function headingFitOf(page: Page): Promise<HeadingFit> {
  const fit = await page.evaluate((selector: string) => {
    const heading = globalThis.document.querySelector(selector);
    if (heading === null) {
      return { lines: 0, size: "", truncated: false, weight: "" };
    }
    const style = globalThis.getComputedStyle(heading);
    return {
      lines: Math.round(heading.clientHeight / Number(style.lineHeight.replace("px", ""))),
      size: style.fontSize,
      truncated: heading.scrollHeight > heading.clientHeight,
      weight: style.fontWeight,
    };
  }, HEADING);
  return { ...fit, covered: await headingCovered(page) };
}

async function metaLookOf(page: Page): Promise<MetaLook> {
  const look = await page.evaluate((selector: string) => {
    const meta = globalThis.document.querySelector(selector);
    if (meta === null) {
      return { font: "", size: "" };
    }
    const style = globalThis.getComputedStyle(meta);
    return { font: style.fontFamily, size: style.fontSize };
  }, META);
  return look;
}

async function titledThreadOpen(page: Page): Promise<string> {
  const name = unique("browser-thread-title");
  const { token } = await newIdentity({ kind: "human", name });
  await adminClient().createChannel({ name });
  const { message } = await adminClient().createMessage({ channel: name, text: "A titled thread" });
  await adminClient().setThreadTitle(message.id, LONG_TITLE);
  await page.setViewportSize(WIDE);
  await logInToChannels({ page, token });
  await page.goto(`/#/channels/${name}/threads/${String(message.id)}`);
  return name;
}

test("a 100-character thread title wraps to two lines in the panel's header, clamped, with no button over it, over a small mono line", async ({
  page,
}) => {
  const name = await titledThreadOpen(page);
  const heading = inThread(page).getByRole("heading", { exact: true, level: 2, name: LONG_TITLE });
  const meta = inThread(page).getByText(`Thread · #${name}`, { exact: true });

  await expect(heading).toBeVisible();
  await expect(meta).toBeVisible();
  await expect(inThread(page).getByRole("link", { exact: true, name: "Close panel" })).toBeInViewport({ ratio: 1 });

  expect(await headingFitOf(page)).toStrictEqual({
    covered: false,
    lines: TWO_LINES,
    size: "15px",
    truncated: true,
    weight: "600",
  });
  expect(await metaLookOf(page)).toStrictEqual({ font: expect.stringContaining("Mono"), size: "11px" });
});

async function untitledThreadOpen(page: Page): Promise<void> {
  const name = unique("browser-thread-add-title");
  const { token } = await newIdentity({ kind: "human", name });
  await adminClient().createChannel({ name });
  const { message } = await adminClient().createMessage({ channel: name, text: "An untitled thread" });
  await page.setViewportSize(WIDE);
  await logInToChannels({ page, token });
  await page.goto(`/#/channels/${name}/threads/${String(message.id)}`);
}

async function typedAndPressed(page: Page, text: string, key: string): Promise<void> {
  const box = inThread(page).getByRole("textbox", { exact: true, name: "Title" });

  await expect(box).toBeFocused();

  await box.fill(text);
  await box.press(key);
}

test("Add title, typing and Enter save a thread title, and Escape leaves an edit unsaved", async ({ page }) => {
  await untitledThreadOpen(page);
  const heading = inThread(page).getByRole("heading", { exact: true, level: 2, name: "Saved by Enter" });
  await inThread(page).getByRole("button", { exact: true, name: "Add title" }).click();
  await typedAndPressed(page, "Saved by Enter", "Enter");

  await expect(heading).toBeVisible();
  await expect(inThread(page).getByRole("button", { exact: true, name: "Edit title" })).toBeFocused();

  await page.keyboard.press("Enter");
  await typedAndPressed(page, "Not saved", "Escape");

  await expect(heading).toBeVisible();
  await expect(inThread(page)).toBeVisible();
});
