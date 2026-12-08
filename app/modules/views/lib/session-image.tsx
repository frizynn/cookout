import type { HostSessionImage } from "../../agent-sessions/host-session-images.ts";
import { ImageThumb } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { useSessionImage } from "./use-session-image.ts";

const TEXT = {
  failed: (name: string) => `${name}: not available`,
  loading: "Loading…",
  open: (name: string) => `Open ${name} full size`,
} as const;

type ImageShown = ReturnType<typeof useSessionImage>;

interface SessionImageProps {
  readonly place: { readonly host: string; readonly session: string };
  readonly image: HostSessionImage;
}

function urlOf(shown: ImageShown): string | null {
  if (shown.state !== "shown") {
    return null;
  }
  return shown.url;
}

function labelOf(shown: ImageShown, name: string): string {
  if (shown.state === "failed") {
    return TEXT.failed(name);
  }
  return TEXT.loading;
}

export function SessionImage(props: SessionImageProps): ReactNode {
  const { image, place } = props;
  const shown = useSessionImage({ place, ref: image.ref });
  return (
    <ImageThumb label={labelOf(shown, image.name)} name={image.name} open={TEXT.open(image.name)} url={urlOf(shown)} />
  );
}
