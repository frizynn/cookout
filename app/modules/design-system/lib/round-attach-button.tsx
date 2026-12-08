import type { ComposerImages } from "./composer-images.ts";
import { PaperclipIcon } from "./paperclip-icon.tsx";
import { ROUND_BUTTON } from "./round-button-look.ts";
import type { ReactNode } from "react";
import { useFilePicker } from "./use-file-picker.ts";

const IMAGES = "image/png,image/jpeg,image/gif,image/webp";

interface RoundAttachButtonParts {
  readonly images: ComposerImages;
}

export function RoundAttachButton(parts: RoundAttachButtonParts): ReactNode {
  const { images } = parts;
  const { handleClick, handlePicked, picker } = useFilePicker(images.onAdd);
  return (
    <>
      <button
        aria-label={images.attach}
        className={`${ROUND_BUTTON} -ml-[4px] text-muted-foreground hover:bg-hover hover:text-foreground`}
        onClick={handleClick}
        title={images.attach}
        type="button"
      >
        <PaperclipIcon />
      </button>
      <input
        accept={IMAGES}
        aria-hidden="true"
        className="hidden"
        multiple
        onChange={handlePicked}
        ref={picker}
        tabIndex={-1}
        type="file"
      />
    </>
  );
}
