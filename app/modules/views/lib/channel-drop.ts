import type { ChannelDrop, ChannelSection } from "./channel-sections.ts";
import type { ChannelLayout, ChannelName, FolderId } from "../../channels/index.ts";
import { isChannelName, isFolderId } from "../../channels/index.ts";
import { movedChannel, movedFolder, placed, shownOrder } from "./channel-sections.ts";

type Dragged =
  | { readonly kind: "channel"; readonly channel: ChannelName }
  | { readonly kind: "folder"; readonly folder: FolderId };

interface DropSpot {
  readonly key: string;
  readonly after: boolean;
}

interface DragShown {
  readonly dragged: Dragged | null;
  readonly over: DropSpot | null;
}

interface Spot {
  readonly clientX: number;
  readonly clientY: number;
}

interface Dropping {
  readonly layout: ChannelLayout;
  readonly sections: readonly ChannelSection[];
  readonly dragged: Dragged;
  readonly spot: DropSpot | null;
}

const HALF = 2;
const LOOSE = "loose";
const CHANNEL = "channel:";
const FOLDER = "folder:";

function dropElement({ clientX, clientY }: Spot): HTMLElement | null {
  const under = globalThis.document.elementFromPoint(clientX, clientY);
  if (under === null) {
    return null;
  }
  return under.closest<HTMLElement>("[data-drop]");
}

function spotAt(spot: Spot): DropSpot | null {
  const found = dropElement(spot);
  if (found === null) {
    return null;
  }
  const key = found.dataset["drop"] ?? "";
  const box = found.getBoundingClientRect();
  return { after: spot.clientY > box.top + box.height / HALF, key };
}

function folderOf(key: string): FolderId | null {
  const id = key.slice(FOLDER.length);
  if (key.startsWith(FOLDER) && isFolderId(id)) {
    return id;
  }
  return null;
}

function channelOf(key: string): ChannelName | null {
  const name = key.slice(CHANNEL.length);
  if (key.startsWith(CHANNEL) && isChannelName(name)) {
    return name;
  }
  return null;
}

function channelDrop(spot: DropSpot): ChannelDrop | null {
  const channel = channelOf(spot.key);
  if (channel !== null) {
    return { after: spot.after, channel, kind: "channel" };
  }
  const folder = folderOf(spot.key);
  if (folder !== null || spot.key === LOOSE) {
    return { folder, kind: "folder" };
  }
  return null;
}

function droppedFolder(layout: ChannelLayout, folder: FolderId, spot: DropSpot): ChannelLayout | null {
  const to = folderOf(spot.key);
  if (to === null) {
    return null;
  }
  return movedFolder({ after: spot.after, folder, layout, to });
}

function dropped({ dragged, layout, sections, spot }: Dropping): ChannelLayout | null {
  if (spot === null) {
    return null;
  }
  const full = placed({ layout, names: shownOrder(sections) });
  if (dragged.kind === "folder") {
    return droppedFolder(full, dragged.folder, spot);
  }
  const drop = channelDrop(spot);
  if (drop === null) {
    return null;
  }
  return movedChannel({ drop, layout: full, name: dragged.channel });
}

export { type Dragged, type DragShown, type DropSpot, dropped, type Spot, spotAt };
