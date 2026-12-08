import type { HostSessionImage } from "../../agent-sessions/host-session-images.ts";
import { ImageStrip } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { SessionImage } from "./session-image.tsx";

const NONE = 0;

interface SessionImagesProps {
  readonly place: { readonly host: string; readonly session: string };
  readonly images: readonly HostSessionImage[] | undefined;
}

export function SessionImages(props: SessionImagesProps): ReactNode {
  const { images = [], place } = props;
  if (images.length === NONE) {
    return null;
  }
  return (
    <ImageStrip>
      {images.map((image) => (
        <SessionImage image={image} key={image.ref} place={place} />
      ))}
    </ImageStrip>
  );
}
