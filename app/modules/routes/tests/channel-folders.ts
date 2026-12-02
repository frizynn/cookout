import type {
  ChannelFolder,
  ChannelLayoutRequest,
  ChannelLayoutResponse,
  ChannelName,
  FolderId,
} from "../../channels/index.ts";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { isChannelName, isFolderId } from "../../channels/index.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { adminClient } from "./identities.ts";
import { expect } from "vitest";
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

interface Opening {
  readonly loose: readonly ChannelName[];
  readonly wrap?: (client: CookoutClient) => CookoutClient;
}

async function openWith({ loose, wrap = (client): CookoutClient => client }: Opening): Promise<Opened> {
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

interface Storing {
  readonly client: CookoutClient;
  readonly has: (answer: ChannelLayoutResponse) => boolean;
}

async function stored({ client, has }: Storing): Promise<boolean> {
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

interface Dragging {
  readonly handle: string;
  readonly target: string;
}

async function dragOnto({ handle: handleName, target: targetName }: Dragging): Promise<void> {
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

export {
  dragOnto,
  emptiedInto,
  folderNames,
  INSIDE,
  LOOSE,
  NONE,
  openWith,
  organizing,
  PREFIX,
  PRIMARY,
  PRIMARY_PRESSED,
  shownHrefs,
  stored,
  UNPLACED,
  WORK,
  workChannels,
};
