import { GalleryGroup, TranscriptGallery } from "../../design-system/agent-page.tsx";
import type { HostSessionGalleryImage } from "../../agent-sessions/host-session-asks.ts";
import type { ReactNode } from "react";
import { SessionImage } from "./session-image.tsx";
import { useGalleryOpen } from "./use-gallery-open.ts";
import { useSessionGallery } from "./use-session-gallery.ts";

const TEXT = {
  label: (count: number) => `Images in this session (${String(count)})`,
  made: "Made or shown",
  seen: "Seen",
} as const;

const NONE = 0;

interface SessionGalleryProps {
  readonly place: { readonly host: string; readonly session: string };
  readonly seen: number;
}

function ofKind(
  images: readonly HostSessionGalleryImage[],
  how: HostSessionGalleryImage["how"],
): readonly HostSessionGalleryImage[] {
  return images.filter((image) => image.how === how);
}

export function SessionGallery(props: SessionGalleryProps): ReactNode {
  const { place } = props;
  const { images } = useSessionGallery(props);
  const { open, toggle: handleToggle } = useGalleryOpen();
  if (images.length === NONE) {
    return null;
  }
  const seen = ofKind(images, "seen");
  const made = ofKind(images, "made");
  return (
    <TranscriptGallery label={TEXT.label(images.length)} onToggle={handleToggle} open={open}>
      {seen.length > NONE && (
        <GalleryGroup label={TEXT.seen}>
          {seen.map((image) => (
            <SessionImage image={image} key={image.ref} place={place} />
          ))}
        </GalleryGroup>
      )}
      {made.length > NONE && (
        <GalleryGroup label={TEXT.made}>
          {made.map((image) => (
            <SessionImage image={image} key={image.ref} place={place} />
          ))}
        </GalleryGroup>
      )}
    </TranscriptGallery>
  );
}
