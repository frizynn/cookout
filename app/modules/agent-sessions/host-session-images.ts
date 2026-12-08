/**
 * An image a session saw (what a Read of an image returned, one pasted or named by the person) or made (a file a tool
 * call or the agent's text named), by its host's `ref`, which only that host reads (`image` asks for its bytes), and
 * the name it is shown by.
 */
export interface HostSessionImage {
  readonly ref: string;
  readonly name: string;
  readonly how: "seen" | "made";
}

/** The image types a host sends, by the bytes it read: never SVG, which can carry script. */
export type HostSessionImageType = "image/png" | "image/jpeg" | "image/gif" | "image/webp";

/** One part of an image's bytes in base64, `part` of `parts`, as a host answers an `image` ask. */
export interface HostSessionImagePart {
  readonly kind: "image";
  readonly ref: string;
  readonly mime: HostSessionImageType;
  readonly part: number;
  readonly parts: number;
  readonly data: string;
}
