import {
  INSIDE,
  LOOSE,
  NONE,
  PRIMARY_PRESSED,
  UNPLACED,
  WORK,
  dragOnto,
  emptiedInto,
  folderNames,
  openWith,
  organizing,
  shownHrefs,
  stored,
  workChannels,
} from "./channel-folders.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import type { CookoutClient } from "../../sdk/index.ts";
import { inSidebar } from "./regions.ts";

it("a folder lists its channels under its name after the loose ones, and a channel it doesn't name stays loose", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [LOOSE] });
  const folder = await inSidebar().findByRole("button", { name: "Work" });
  const hrefs = await shownHrefs();
  const inside = within(screen.getByRole("list", { name: "Work" })).getByRole("link");

  expect(hrefs).toStrictEqual([`#/channels/${LOOSE}`, `#/channels/${UNPLACED}`, `#/channels/${INSIDE}`]);
  expect([folder.getAttribute("aria-expanded"), inside.textContent]).toStrictEqual(["true", `#${INSIDE}`]);

  await opened.close();
});

it("closing a folder hides its channels, and it stays closed for that person on the next load", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  fireEvent.click(await inSidebar().findByRole("button", { name: "Work" }));
  await stored({ client: opened.client, has: (answer) => answer.closed.includes(WORK.id) });
  opened.reload();
  const folder = await inSidebar().findByRole("button", { name: "Work" });

  expect([folder.getAttribute("aria-expanded"), screen.queryByRole("list", { name: "Work" })]).toStrictEqual([
    "false",
    null,
  ]);

  await opened.close();
});

it("organizing makes a folder, and renaming it is kept on the board", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  await organizing();
  fireEvent.click(await inSidebar().findByRole("button", { name: "New folder" }));
  const name = await screen.findByDisplayValue("New folder");
  fireEvent.change(name, { target: { value: "Stores" } });
  fireEvent.blur(name);

  await expect(stored({ client: opened.client, has: (answer) => folderNames(answer) === "Work,Stores" })).resolves.toBe(
    true,
  );

  await opened.close();
});

it("deleting a folder leaves its channels loose, and Done goes back to the links", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [] });
  await organizing();
  fireEvent.click(await inSidebar().findByRole("button", { name: "Delete folder Work" }));
  await stored({ client: opened.client, has: emptiedInto });
  fireEvent.click(inSidebar().getByRole("button", { name: "Done" }));
  const link = await inSidebar().findByRole("link", { name: `#${INSIDE}` });

  expect(link.getAttribute("href")).toBe(`#/channels/${INSIDE}`);

  await opened.close();
});

it("dragging a channel's handle onto a folder moves the channel into it", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith({ loose: [LOOSE] });
  await organizing();
  await dragOnto({ handle: `Move #${LOOSE}`, target: "Move folder Work" });

  await expect(
    stored({ client: opened.client, has: (answer) => workChannels(answer) === `${INSIDE},${LOOSE}` }),
  ).resolves.toBe(true);

  await opened.close();
});

interface Counting {
  readonly wrap: (client: CookoutClient) => CookoutClient;
  readonly allow: () => void;
  readonly writes: () => number;
}

function failingReads(): Counting {
  let allowed = false;
  let writes = NONE;
  return {
    allow: () => {
      allowed = true;
    },
    wrap: (client) => ({
      ...client,
      channelLayout: async () => {
        if (!allowed) {
          throw new TypeError("the board does not answer");
        }
        const found = await client.channelLayout();
        return found;
      },
      setChannelLayout: async (layout) => {
        writes += PRIMARY_PRESSED;
        const set = await client.setChannelLayout(layout);
        return set;
      },
    }),
    writes: () => writes,
  };
}

async function organizedAgain(counting: Counting): Promise<HTMLElement> {
  await inSidebar().findByText("Loading folders…");
  counting.allow();
  fireEvent.click(inSidebar().getByRole("button", { name: "Done" }));
  await organizing();
  const editor = await inSidebar().findByRole("button", { name: "Move folder Work" });
  return editor;
}

it("while the layout can't be read, the sidebar shows no folders and Organize waits for it, writing nothing", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const counting = failingReads();
  const opened = await openWith({ loose: [], wrap: counting.wrap });
  await inSidebar().findByRole("link", { name: `#${INSIDE}` });
  const before = inSidebar().queryByRole("button", { name: "Work" });
  await organizing();
  const editor = await organizedAgain(counting);

  expect([before, editor.tagName, counting.writes()]).toStrictEqual([null, "BUTTON", NONE]);

  await opened.close();
});
