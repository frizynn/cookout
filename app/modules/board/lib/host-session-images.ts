import type { HostSessionAnswer, HostSessionGalleryImage } from "../../agent-sessions/host-session-asks.ts";
import type { AskClient } from "./host-session-reads.ts";
import type { HostSessionImageType } from "../../agent-sessions/host-session-images.ts";
import type { HostSessionPlace } from "./host-session-chat-state.ts";
import { hostSessionAskRules } from "../../agent-sessions/host-session-asks.ts";
import { keyOf } from "./host-session-chat-state.ts";

type ImagePart = Extract<HostSessionAnswer, { readonly kind: "image" }>;

type ImageShown =
  | { readonly state: "loading" }
  | { readonly state: "shown"; readonly url: string }
  | { readonly state: "failed" };

interface GalleryShown {
  readonly images: readonly HostSessionGalleryImage[];
  readonly loaded: boolean;
}

interface ImageAt {
  readonly place: HostSessionPlace;
  readonly ref: string;
}

interface GalleryAsked {
  readonly place: HostSessionPlace;
  readonly seen: number;
}

interface SessionImagesStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly image: (at: ImageAt) => ImageShown;
  readonly load: (at: ImageAt) => void;
  readonly release: (at: ImageAt) => void;
  readonly gallery: (place: HostSessionPlace) => GalleryShown;
  readonly loadGallery: (asked: GalleryAsked) => void;
}

const LOADING: ImageShown = { state: "loading" };
const FAILED: ImageShown = { state: "failed" };
const NO_GALLERY: GalleryShown = { images: [], loaded: false };
const KEPT = 120;
const FIRST = 0;
const NEXT = 1;
const NONE = 0;

function imageKey({ place, ref }: ImageAt): string {
  return `${keyOf(place)}\n${ref}`;
}

function bytesOf(data: string): Uint8Array<ArrayBuffer> {
  const text = atob(data);
  const bytes = new Uint8Array(text.length);
  for (let at = FIRST; at < text.length; at += NEXT) {
    bytes[at] = text.codePointAt(at) ?? FIRST;
  }
  return bytes;
}

async function partOf(client: AskClient, at: ImageAt, part: number): Promise<ImagePart | null> {
  const answer = await client.askHostSession(at.place, { kind: "image", part, ref: at.ref });
  if (answer.kind !== "image" || answer.part !== part) {
    return null;
  }
  return answer;
}

interface Reading {
  readonly client: AskClient;
  readonly at: ImageAt;
  readonly count: number;
}

async function partsFrom(reading: Reading, read: readonly ImagePart[]): Promise<readonly ImagePart[] | null> {
  if (read.length >= reading.count) {
    return read;
  }
  const next = await partOf(reading.client, reading.at, read.length);
  if (next === null) {
    return null;
  }
  return partsFrom(reading, [...read, next]);
}

async function allParts(client: AskClient, at: ImageAt, first: ImagePart): Promise<readonly ImagePart[] | null> {
  const count = Math.min(first.parts, hostSessionAskRules.imageParts);
  const parts = await partsFrom({ at, client, count }, [first]);
  return parts;
}

async function blobOf(client: AskClient, at: ImageAt): Promise<string | null> {
  const first = await partOf(client, at, FIRST);
  if (first === null) {
    return null;
  }
  const parts = await allParts(client, at, first);
  if (parts === null) {
    return null;
  }
  const type: HostSessionImageType = first.mime;
  const blob = new Blob(
    parts.map((part) => bytesOf(part.data)),
    { type },
  );
  return URL.createObjectURL(blob);
}

interface Kept {
  readonly images: Map<string, ImageShown>;
  readonly galleries: Map<string, GalleryShown>;
  readonly asked: Map<string, number>;
  readonly shown: Map<string, number>;
  readonly listeners: Set<() => void>;
}

function told(kept: Kept): void {
  for (const listener of kept.listeners) {
    listener();
  }
}

function forget(kept: Kept, key: string, image: ImageShown): void {
  kept.images.delete(key);
  if (image.state === "shown") {
    URL.revokeObjectURL(image.url);
  }
}

function forgetUnshown(kept: Kept): void {
  const unshown = [...kept.images].filter(
    ([key, image]: readonly [string, ImageShown]) =>
      (kept.shown.get(key) ?? NONE) === NONE && image.state !== "loading",
  );
  for (const [key, image] of unshown.slice(NONE, Math.max(NONE, kept.images.size - KEPT))) {
    forget(kept, key, image);
  }
}

function shownOf(url: string | null): ImageShown {
  if (url === null) {
    return FAILED;
  }
  return { state: "shown", url };
}

function galleryOf(answer: HostSessionAnswer): GalleryShown {
  if (answer.kind !== "images") {
    return { images: [], loaded: true };
  }
  return { images: answer.images, loaded: true };
}

async function loadInto(kept: Kept, client: AskClient, at: ImageAt): Promise<void> {
  const key = imageKey(at);
  try {
    kept.images.set(key, shownOf(await blobOf(client, at)));
  } catch {
    kept.images.set(key, FAILED);
  }
  forgetUnshown(kept);
  told(kept);
}

async function galleryInto(kept: Kept, client: AskClient, place: HostSessionPlace): Promise<void> {
  try {
    kept.galleries.set(keyOf(place), galleryOf(await client.askHostSession(place, { kind: "images" })));
  } catch {
    kept.galleries.set(keyOf(place), { images: [], loaded: true });
  }
  told(kept);
}

async function after(previous: Promise<void>, work: () => Promise<void>): Promise<void> {
  await previous;
  await work();
}

function createHostSessionImages(client: AskClient): SessionImagesStore {
  const kept: Kept = {
    asked: new Map(),
    galleries: new Map(),
    images: new Map(),
    listeners: new Set(),
    shown: new Map(),
  };
  let queue: Promise<void> = Promise.resolve();
  return {
    gallery: (place) => kept.galleries.get(keyOf(place)) ?? NO_GALLERY,
    image: (at) => kept.images.get(imageKey(at)) ?? LOADING,
    load: (at) => {
      const key = imageKey(at);
      kept.shown.set(key, (kept.shown.get(key) ?? NONE) + NEXT);
      if (kept.images.has(key)) {
        return;
      }
      kept.images.set(key, LOADING);
      queue = after(queue, async () => {
        await loadInto(kept, client, at);
      });
    },
    loadGallery: ({ place, seen }) => {
      const key = keyOf(place);
      if (kept.asked.get(key) === seen) {
        return;
      }
      kept.asked.set(key, seen);
      queue = after(queue, async () => {
        await galleryInto(kept, client, place);
      });
    },
    release: (at) => {
      const key = imageKey(at);
      kept.shown.set(key, Math.max(NONE, (kept.shown.get(key) ?? NONE) - NEXT));
    },
    subscribe: (listener) => {
      kept.listeners.add(listener);
      return () => {
        kept.listeners.delete(listener);
      };
    },
  };
}

export { createHostSessionImages, type GalleryShown, type ImageAt, type ImageShown, type SessionImagesStore };
