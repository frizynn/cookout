import { ComposerImageItem } from "./composer-image-item.tsx";
import type { ComposerImages } from "./composer-images.ts";
import { PendingList } from "./pending-list.tsx";
import type { ReactNode } from "react";

const NONE = 0;

interface PlainComposerFilesParts {
  readonly images: ComposerImages;
}

export function PlainComposerFiles(parts: PlainComposerFilesParts): ReactNode {
  const { images } = parts;
  if (images.list.length === NONE) {
    return null;
  }
  return (
    <PendingList label={images.label}>
      {images.list.map((image) => (
        <ComposerImageItem image={image} images={images} key={image.key} />
      ))}
    </PendingList>
  );
}
