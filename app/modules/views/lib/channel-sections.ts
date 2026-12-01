import type { ChannelFolder, ChannelLayout, ChannelName, FolderId } from "../../channels/index.ts";
import { isFolderId } from "../../channels/index.ts";

interface ChannelSection {
  readonly folder: ChannelFolder | null;
  readonly channels: readonly ChannelName[];
}

type ChannelDrop =
  | { readonly kind: "channel"; readonly channel: ChannelName; readonly after: boolean }
  | { readonly kind: "folder"; readonly folder: FolderId | null };

interface Placing {
  readonly layout: ChannelLayout;
  readonly names: readonly ChannelName[];
}

interface ChannelMove {
  readonly layout: ChannelLayout;
  readonly name: ChannelName;
  readonly drop: ChannelDrop;
}

interface FolderMove {
  readonly layout: ChannelLayout;
  readonly folder: FolderId;
  readonly to: FolderId;
  readonly after: boolean;
}

interface FolderChange {
  readonly layout: ChannelLayout;
  readonly folder: FolderId;
  readonly name: string;
}

const START = 0;
const NEXT = 1;
const NOT_FOUND = -1;

function placed({ layout, names }: Placing): ChannelLayout {
  const known = new Set(names);
  const named = new Set([...layout.loose, ...layout.folders.flatMap((folder) => folder.channels)]);
  function kept(channels: readonly ChannelName[]): readonly ChannelName[] {
    return channels.filter((name) => known.has(name));
  }
  const unplaced = names.filter((name) => !named.has(name)).toSorted((first, second) => first.localeCompare(second));
  return {
    folders: layout.folders.map((folder) => ({ ...folder, channels: kept(folder.channels) })),
    loose: [...kept(layout.loose), ...unplaced],
  };
}

function sectionsOf(placing: Placing): readonly ChannelSection[] {
  const full = placed(placing);
  return [
    { channels: full.loose, folder: null },
    ...full.folders.map((folder) => ({ channels: folder.channels, folder })),
  ];
}

function looseChannels(sections: readonly ChannelSection[]): readonly ChannelName[] {
  return sections.filter((section) => section.folder === null).flatMap((section) => section.channels);
}

function folderSections(sections: readonly ChannelSection[]): readonly ChannelSection[] {
  return sections.filter((section) => section.folder !== null);
}

function sectionKey(section: ChannelSection): string {
  if (section.folder === null) {
    return "";
  }
  return section.folder.id;
}

function shownOrder(sections: readonly ChannelSection[]): readonly ChannelName[] {
  return sections.flatMap((section) => section.channels);
}

function insertedAt(channels: readonly ChannelName[], { drop, name }: ChannelMove): readonly ChannelName[] {
  if (drop.kind === "folder") {
    return [...channels, name];
  }
  const spot = channels.indexOf(drop.channel) + Number(drop.after);
  return [...channels.slice(START, spot), name, ...channels.slice(spot)];
}

function holds(channels: readonly ChannelName[], drop: ChannelDrop, folder: FolderId | null): boolean {
  if (drop.kind === "folder") {
    return drop.folder === folder;
  }
  return channels.includes(drop.channel);
}

function movedChannel(move: ChannelMove): ChannelLayout {
  const { drop, layout, name } = move;
  if (drop.kind === "channel" && drop.channel === name) {
    return layout;
  }
  function into(channels: readonly ChannelName[], folder: FolderId | null): readonly ChannelName[] {
    const rest = channels.filter((each) => each !== name);
    if (!holds(rest, drop, folder)) {
      return rest;
    }
    return insertedAt(rest, move);
  }
  return {
    folders: layout.folders.map((folder) => ({ ...folder, channels: into(folder.channels, folder.id) })),
    loose: into(layout.loose, null),
  };
}

function movedFolder({ after, folder, layout, to }: FolderMove): ChannelLayout {
  const moving = layout.folders.filter((each) => each.id === folder);
  const rest = layout.folders.filter((each) => each.id !== folder);
  const at = rest.findIndex((each) => each.id === to);
  if (folder === to || at === NOT_FOUND) {
    return layout;
  }
  const spot = at + Number(after);
  return { ...layout, folders: [...rest.slice(START, spot), ...moving, ...rest.slice(spot)] };
}

function freeId(taken: ReadonlySet<string>, number: number): FolderId {
  const id = `folder-${String(number)}`;
  if (taken.has(id) || !isFolderId(id)) {
    return freeId(taken, number + NEXT);
  }
  return id;
}

function withFolder({ layout, name }: Omit<FolderChange, "folder">): ChannelLayout {
  const id = freeId(new Set<string>(layout.folders.map((folder) => folder.id)), NEXT);
  return { ...layout, folders: [...layout.folders, { channels: [], id, name }] };
}

function renamed({ folder, layout, name }: FolderChange): ChannelLayout {
  function named(each: ChannelFolder): ChannelFolder {
    if (each.id === folder) {
      return { ...each, name };
    }
    return each;
  }
  return { ...layout, folders: layout.folders.map(named) };
}

function withoutFolder({ folder, layout }: Omit<FolderChange, "name">): ChannelLayout {
  const gone = layout.folders.filter((each) => each.id === folder).flatMap((each) => each.channels);
  return { folders: layout.folders.filter((each) => each.id !== folder), loose: [...layout.loose, ...gone] };
}

export {
  type ChannelDrop,
  type ChannelSection,
  folderSections,
  looseChannels,
  movedChannel,
  movedFolder,
  placed,
  renamed,
  sectionKey,
  sectionsOf,
  shownOrder,
  withFolder,
  withoutFolder,
};
