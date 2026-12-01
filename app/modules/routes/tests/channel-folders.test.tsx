import type {
  ChannelFolder,
  ChannelLayoutRequest,
  ChannelLayoutResponse,
  ChannelName,
  FolderId,
} from "../../channels/index.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { isChannelName, isFolderId } from "../../channels/index.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { adminClient } from "./identities.ts";
import { inSidebar } from "./regions.ts";
import { openAt } from "./render.tsx";

const PREFIX = "#/channels/web-folders-";
const PRIMARY = 0;
const NONE = 0;
const PRIMARY_PRESSED = 1;

function folderId(value: string): FolderId {
  if (isFolderId(value)) {
    return value;
  }
  throw new TypeError(value);
}

function channel(value: string): ChannelName {
  if (isChannelName(value)) {
    return value;
  }
  throw new TypeError(value);
}

const LOOSE = channel("web-folders-loose");
const INSIDE = channel("web-folders-inside");
const UNPLACED = channel("web-folders-unplaced");
const WORK: ChannelFolder = { channels: [INSIDE], id: folderId("work"), name: "Work" };

interface Opened {
  readonly client: CookoutClient;
  readonly reload: () => void;
  readonly close: () => Promise<void>;
}

async function created(client: CookoutClient, name: ChannelName): Promise<void> {
  const listed = await client.listChannels();
  if (!listed.channels.some((each) => each.name === name)) {
    await client.createChannel({ name });
  }
}

async function laidOut(client: CookoutClient, layout: Omit<ChannelLayoutRequest, "version">): Promise<void> {
  const { version } = await client.channelLayout();
  await client.setChannelLayout({ ...layout, version });
}

async function openWith(
  loose: readonly ChannelName[],
  wrap: (client: CookoutClient) => CookoutClient = (client) => client,
): Promise<Opened> {
  const client = adminClient();
  await Promise.all(
    [LOOSE, INSIDE, UNPLACED].map(async (name) => {
      await created(client, name);
    }),
  );
  await client.setClosedFolders([]);
  await laidOut(client, { folders: [WORK], loose });
  let unmount = openAt({ client: wrap(client), hash: "#/" });
  return {
    client,
    close: async () => {
      unmount();
      await laidOut(client, { folders: [], loose: [] });
      await client.setClosedFolders([]);
    },
    reload: () => {
      unmount();
      unmount = openAt({ client: wrap(client), hash: "#/" });
    },
  };
}

async function organizing(): Promise<void> {
  fireEvent.click(await inSidebar().findByRole("button", { name: "Organize channels" }));
}

async function shownHrefs(): Promise<readonly string[]> {
  const list = await screen.findByRole("list", { name: "Channels" });
  const hrefs: string[] = [];
  for (const link of within(list).getAllByRole("link")) {
    hrefs.push(link.getAttribute("href") ?? "");
  }
  return hrefs.filter((href) => href.startsWith(PREFIX));
}

async function stored(client: CookoutClient, has: (answer: ChannelLayoutResponse) => boolean): Promise<boolean> {
  const found = await waitFor(async () => {
    const answer = await client.channelLayout();

    expect(has(answer)).toBe(true);

    return answer;
  });
  return has(found);
}

function folderNames({ layout }: ChannelLayoutResponse): string {
  return layout.folders.map((folder) => folder.name).join(",");
}

function emptiedInto({ layout }: ChannelLayoutResponse): boolean {
  return layout.folders.length === NONE && layout.loose.includes(INSIDE);
}

async function dragOnto(handleName: string, targetName: string): Promise<void> {
  const handle = await inSidebar().findByRole("button", { name: handleName });
  const target = inSidebar().getByRole("button", { name: targetName });
  document.elementFromPoint = (): Element => target;
  fireEvent.pointerDown(handle, { button: PRIMARY });
  fireEvent.pointerMove(document, { buttons: PRIMARY_PRESSED, clientX: 1, clientY: 1 });
  fireEvent.pointerUp(document);
}

function workChannels({ layout }: ChannelLayoutResponse): string {
  return layout.folders
    .filter((folder) => folder.id === WORK.id)
    .flatMap((folder) => folder.channels)
    .join(",");
}

it("a folder lists its channels under its name after the loose ones, and a channel it doesn't name stays loose", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const opened = await openWith([LOOSE]);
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

  const opened = await openWith([]);
  fireEvent.click(await inSidebar().findByRole("button", { name: "Work" }));
  await stored(opened.client, (answer) => answer.closed.includes(WORK.id));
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

  const opened = await openWith([]);
  await organizing();
  fireEvent.click(await inSidebar().findByRole("button", { name: "New folder" }));
  const name = await screen.findByDisplayValue("New folder");
  fireEvent.change(name, { target: { value: "Stores" } });
  fireEvent.blur(name);

  await expect(stored(opened.client, (answer) => folderNames(answer) === "Work,Stores")).resolves.toBe(true);

  await opened.close();
});

it("deleting a folder leaves its channels loose, and Done goes back to the links", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith([]);
  await organizing();
  fireEvent.click(await inSidebar().findByRole("button", { name: "Delete folder Work" }));
  await stored(opened.client, emptiedInto);
  fireEvent.click(inSidebar().getByRole("button", { name: "Done" }));
  const link = await inSidebar().findByRole("link", { name: `#${INSIDE}` });

  expect(link.getAttribute("href")).toBe(`#/channels/${INSIDE}`);

  await opened.close();
});

it("dragging a channel's handle onto a folder moves the channel into it", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const opened = await openWith([LOOSE]);
  await organizing();
  await dragOnto(`Move #${LOOSE}`, "Move folder Work");

  await expect(stored(opened.client, (answer) => workChannels(answer) === `${INSIDE},${LOOSE}`)).resolves.toBe(true);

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
  const opened = await openWith([], counting.wrap);
  await inSidebar().findByRole("link", { name: `#${INSIDE}` });
  const before = inSidebar().queryByRole("button", { name: "Work" });
  await organizing();
  const editor = await organizedAgain(counting);

  expect([before, editor.tagName, counting.writes()]).toStrictEqual([null, "BUTTON", NONE]);

  await opened.close();
});
