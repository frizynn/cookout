import type { ChangeEvent, ClipboardEvent, KeyboardEvent, ReactNode } from "react";
import { pastedFiles } from "./pasted-files.ts";
import { useCallback } from "react";

interface PlainComposerFieldParts {
  readonly label: string;
  readonly hint: string;
  readonly name: string;
  readonly placeholder: string;
  readonly busy: boolean;
  readonly onTyped: (typed: boolean) => void;
  readonly onFiles: ((files: readonly File[]) => void) | null;
}

const NONE = 0;

function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
    event.preventDefault();
    const { form } = event.currentTarget;
    if (form !== null) {
      form.requestSubmit();
    }
  }
}

export function PlainComposerField(parts: PlainComposerFieldParts): ReactNode {
  const { onFiles, onTyped } = parts;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onTyped(event.currentTarget.value.trim() !== "");
    },
    [onTyped],
  );
  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLTextAreaElement>) => {
      const files = pastedFiles(event);
      if (onFiles !== null && files.length > NONE) {
        event.preventDefault();
        onFiles(files);
      }
    },
    [onFiles],
  );
  return (
    <textarea
      aria-describedby={parts.hint}
      aria-label={parts.label}
      className="max-h-[200px] min-h-[24px] resize-none bg-transparent px-[4px] py-[2px] text-[14px] leading-[1.5] outline-none [field-sizing:content] placeholder:text-faint read-only:opacity-60 max-md:text-[16px]"
      readOnly={parts.busy}
      name={parts.name}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      placeholder={parts.placeholder}
      rows={1}
    />
  );
}
