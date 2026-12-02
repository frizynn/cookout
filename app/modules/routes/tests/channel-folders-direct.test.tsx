import {
  INSIDE,
  LOOSE,
  PRIMARY,
  PRIMARY_PRESSED,
  emptiedInto,
  folderNames,
  openWith,
  stored,
  workChannels,
} from "./channel-folders.ts";
import { expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import type { ChannelLayoutResponse } from "../../channels/index.ts";
import { inSidebar } from "./regions.ts";

function outOfWork(answer: ChannelLayoutResponse): boolean {
  return workChannels(answer) === "" && answer.layout.loose.includes(INSIDE);
}

async function dragWithMouse(linkName: string, onto: () => HTMLElement): Promise<void> {
  const from = await inSidebar().findByRole("link", { name: linkName });
  document.elementFromPoint = (): Element => onto();
  fireEvent.pointerDown(from, { button: PRIMARY, clientX: 0, clientY: 0, pointerType: "mouse" });
  fireEvent.pointerMove(document, { buttons: PRIMARY_PRESSED, clientX: 0, clientY: 20 });
  await inSidebar().findByText("No folder");
  fireEvent.pointerMove(document, { buttons: PRIMARY_PRESSED, clientX: 0, clientY: 21 });
  fireEvent.pointerUp(document);
}

it("without Organize, a channel dragged with the mouse onto a folder moves into it", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [LOOSE] });
  await dragWithMouse(`#${LOOSE}`, () => inSidebar().getByRole("button", { name: "Work" }));

  await expect(
    stored({ client: opened.client, has: (answer) => workChannels(answer) === `${INSIDE},${LOOSE}` }),
  ).resolves.toBe(true);

  await opened.close();
});

it("without Organize, a channel dragged out of its folder onto No folder is loose again", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  await dragWithMouse(`#${INSIDE}`, () => inSidebar().getByText("No folder"));

  await expect(stored({ client: opened.client, has: outOfWork })).resolves.toBe(true);

  await opened.close();
});

it("without Organize, a folder's Rename folder names it again", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  fireEvent.click(await inSidebar().findByRole("button", { name: "Rename folder Work" }));
  const name = await screen.findByDisplayValue("Work");
  fireEvent.change(name, { target: { value: "Stores" } });
  fireEvent.blur(name);

  await expect(stored({ client: opened.client, has: (answer) => folderNames(answer) === "Stores" })).resolves.toBe(
    true,
  );
  await expect(inSidebar().findByRole("button", { name: "Stores" })).resolves.toBeDefined();

  await opened.close();
});

it("without Organize, a folder's Delete folder leaves its channels loose", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  fireEvent.click(await inSidebar().findByRole("button", { name: "Delete folder Work" }));

  await expect(stored({ client: opened.client, has: emptiedInto })).resolves.toBe(true);

  await opened.close();
});
