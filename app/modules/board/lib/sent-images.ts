import type { HostSessionImageType, HostSessionSentImage } from "../../agent-sessions/host-session-images.ts";

const BUDGET = 640_000;
const PER_IMAGE = 240_000;
const LONGEST = 2000;
const QUALITY = 0.85;
const SHRINK = 0.75;
const TRIES = 6;
const CHUNK = 0x80_00;
const NONE = 0;
const ONE = 1;
const JPEG: HostSessionImageType = "image/jpeg";
const TYPES: readonly string[] = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
] satisfies HostSessionImageType[];

function isImageType(type: string): type is HostSessionImageType {
  return TYPES.includes(type);
}

function base64Of(bytes: Readonly<Uint8Array>): string {
  let text = "";
  for (let at = NONE; at < bytes.length; at += CHUNK) {
    text += String.fromCodePoint(...bytes.subarray(at, at + CHUNK));
  }
  return btoa(text);
}

async function sentAs(blob: Blob, type: HostSessionImageType): Promise<HostSessionSentImage> {
  return { data: base64Of(new Uint8Array(await blob.arrayBuffer())), type };
}

interface Shrinking {
  readonly bitmap: ImageBitmap;
  readonly scale: number;
  readonly budget: number;
  readonly left: number;
}

async function drawn({ bitmap, scale }: Shrinking): Promise<Blob> {
  const canvas = new OffscreenCanvas(
    Math.max(ONE, Math.round(bitmap.width * scale)),
    Math.max(ONE, Math.round(bitmap.height * scale)),
  );
  const context = canvas.getContext("2d");
  if (context !== null) {
    context.fillStyle = "#fff";
    context.fillRect(NONE, NONE, canvas.width, canvas.height);
    context.drawImage(bitmap, NONE, NONE, canvas.width, canvas.height);
  }
  const made = await canvas.convertToBlob({ quality: QUALITY, type: JPEG });
  return made;
}

async function shrunkFrom(shrinking: Shrinking): Promise<Blob> {
  if (shrinking.left === NONE) {
    throw new Error("The image is too big to send, even made smaller.");
  }
  const made = await drawn(shrinking);
  if (made.size <= shrinking.budget) {
    return made;
  }
  return shrunkFrom({ ...shrinking, left: shrinking.left - ONE, scale: shrinking.scale * SHRINK });
}

async function shrunk(blob: Blob, budget: number): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(ONE, LONGEST / Math.max(bitmap.width, bitmap.height));
  try {
    return await shrunkFrom({ bitmap, budget, left: TRIES, scale });
  } finally {
    bitmap.close();
  }
}

async function sentOne(image: Blob, share: number): Promise<HostSessionSentImage> {
  if (isImageType(image.type) && image.size <= share) {
    return sentAs(image, image.type);
  }
  const smaller = await shrunk(image, share);
  return sentAs(smaller, JPEG);
}

export async function sentImages(images: readonly Blob[]): Promise<HostSessionSentImage[]> {
  const share = Math.min(PER_IMAGE, Math.floor(BUDGET / Math.max(ONE, images.length)));
  const sent = await Promise.all(
    images.map(async (image) => {
      const one = await sentOne(image, share);
      return one;
    }),
  );
  return sent;
}
