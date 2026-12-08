import { BOX_BUTTON } from "./box-button-style.ts";
import { PaperclipIcon } from "./paperclip-icon.tsx";
import type { ReactNode } from "react";
import type { Shortcut } from "./shortcut.ts";
import { useFilePicker } from "./use-file-picker.ts";

interface AttachButtonParts {
  readonly label: string;
  readonly keys: Shortcut;
  readonly onFiles: (files: readonly File[]) => void;
}

export function AttachButton(parts: AttachButtonParts): ReactNode {
  const { handleClick, handlePicked, picker } = useFilePicker(parts.onFiles);
  return (
    <>
      <button
        aria-keyshortcuts={parts.keys.keys}
        aria-label={parts.label}
        className={`${BOX_BUTTON} bg-background text-muted-foreground shadow-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring`}
        onClick={handleClick}
        title={`${parts.label} (${parts.keys.label})`}
        type="button"
      >
        <PaperclipIcon />
      </button>
      <input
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
