import type { ComposerImage, ComposerImages } from "./composer-images.ts";
import { AttachmentImage } from "./attachment-image.tsx";
import { PendingItem } from "./pending-item.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface ComposerImageItemParts {
  readonly image: ComposerImage;
  readonly images: ComposerImages;
}

export function ComposerImageItem(parts: ComposerImageItemParts): ReactNode {
  const { image, images } = parts;
  const { onRemove } = images;
  const handleRemove = useCallback(() => {
    onRemove(image.key);
  }, [image.key, onRemove]);
  return (
    <PendingItem onRemove={handleRemove} removeLabel={images.removeLabel(image.name)}>
      <AttachmentImage name={image.name} size={null} small src={image.preview} />
    </PendingItem>
  );
}
