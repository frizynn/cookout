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

/** An image a viewer sends a session with a message: its type and its bytes in base64, as the viewer's page made them. */
export interface HostSessionSentImage {
  readonly type: HostSessionImageType;
  readonly data: string;
}

/** The images one message carries, and each one's longest base64; the board's 1 MiB body bounds them together. */
export const hostSessionSentImageRules = { count: 4, data: 900_000 } as const;

/** One part of an image's bytes in base64, `part` of `parts`, as a host answers an `image` ask. */
export interface HostSessionImagePart {
  readonly kind: "image";
  readonly ref: string;
  readonly mime: HostSessionImageType;
  readonly part: number;
  readonly parts: number;
  readonly data: string;
}
