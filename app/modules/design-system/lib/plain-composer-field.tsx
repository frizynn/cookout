import type { KeyboardEvent, ReactNode } from "react";

interface PlainComposerFieldParts {
  readonly label: string;
  readonly hint: string;
  readonly name: string;
  readonly placeholder: string;
  readonly busy: boolean;
}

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
  return (
    <textarea
      aria-describedby={parts.hint}
      aria-label={parts.label}
      className="max-h-[200px] min-h-[24px] resize-none bg-transparent px-[4px] py-[2px] text-[14px] leading-[1.5] outline-none [field-sizing:content] placeholder:text-faint read-only:opacity-60 max-md:text-[16px]"
      readOnly={parts.busy}
      name={parts.name}
      onKeyDown={handleKeyDown}
      placeholder={parts.placeholder}
      rows={1}
    />
  );
}
