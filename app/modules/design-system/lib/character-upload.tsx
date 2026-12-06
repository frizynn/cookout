import type { ChangeEvent, ReactNode } from "react";
import { useCallback, useRef } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";

interface CharacterUploadParts {
  readonly accept: readonly string[];
  readonly onShuffle: () => void;
  readonly onFile: (file: Blob) => void;
}

const TEXT = { more: "More like these", upload: "Upload an image…" } as const;

export function CharacterUpload(parts: CharacterUploadParts): ReactNode {
  const { onFile } = parts;
  const picker = useRef<HTMLInputElement>(null);
  const handleShuffle = parts.onShuffle;
  const handleUpload = useCallback(() => {
    if (picker.current !== null) {
      picker.current.click();
    }
  }, []);
  const handlePicked = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      for (const file of input.files ?? []) {
        onFile(file);
      }
      input.value = "";
    },
    [onFile],
  );
  return (
    <span className="flex items-center justify-between gap-2">
      <button className={SECONDARY_BUTTON} onClick={handleShuffle} type="button">
        {TEXT.more}
      </button>
      <button className={SECONDARY_BUTTON} onClick={handleUpload} type="button">
        {TEXT.upload}
      </button>
      <input
        accept={parts.accept.join(",")}
        aria-hidden="true"
        className="hidden"
        onChange={handlePicked}
        ref={picker}
        tabIndex={-1}
        type="file"
      />
    </span>
  );
}
