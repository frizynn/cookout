import type { HostSessionEntry } from "../../agent-sessions/host-session-asks.ts";
import type { HostSessionImage } from "../../agent-sessions/host-session-images.ts";

const NO_IMAGES = 0;
const NEXT = 1;
const FILE = "f:";
const READ = "t";
const PASTED = "pasted image";

interface Shown {
  readonly refs: Set<string>;
  readonly read: Set<string>;
  readonly files: Set<string>;
}

function fileName(ref: string): string {
  return ref.slice(ref.lastIndexOf("/") + NEXT);
}

function isShown(shown: Shown, image: HostSessionImage): boolean {
  const { ref } = image;
  if (shown.refs.has(ref)) {
    return true;
  }
  if (ref.startsWith(FILE)) {
    return shown.read.has(fileName(ref));
  }
  return ref.startsWith(READ) && image.name !== PASTED && shown.files.has(image.name);
}

function show(shown: Shown, image: HostSessionImage): void {
  shown.refs.add(image.ref);
  if (image.ref.startsWith(FILE)) {
    shown.files.add(fileName(image.ref));
  } else if (image.ref.startsWith(READ) && image.name !== PASTED) {
    shown.read.add(image.name);
  }
}

interface Showing {
  readonly shown: Shown;
  readonly images: readonly HostSessionImage[];
}

function firstShown(showing: Showing): readonly HostSessionImage[] {
  const { images, shown } = showing;
  const kept: HostSessionImage[] = [];
  for (const image of images) {
    if (!isShown(shown, image)) {
      show(shown, image);
      kept.push(image);
    }
  }
  return kept;
}

interface EntryShowing {
  readonly shown: Shown;
  readonly entry: HostSessionEntry;
}

function entryOnce(showing: EntryShowing): HostSessionEntry {
  const { images = [], ...rest } = showing.entry;
  const kept = firstShown({ images, shown: showing.shown });
  if (kept.length === NO_IMAGES) {
    return rest;
  }
  return { ...rest, images: kept };
}

function noneShown(): Shown {
  return { files: new Set(), read: new Set(), refs: new Set() };
}

export { entryOnce, firstShown, noneShown, type Shown };
