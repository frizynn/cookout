import type { KeyboardEvent, ReactNode, SubmitEvent } from "react";
import { useCallback, useRef } from "react";

interface PlainComposerParts {
  readonly label: string;
  readonly placeholder: string;
  readonly hint: string;
  readonly send: string;
  readonly busy: boolean;
  readonly onSend: (text: string) => void;
}

const FIELD = "text";

type Submitted = Readonly<Pick<SubmitEvent<HTMLFormElement>, "preventDefault">>;

function textOf(data: Readonly<FormData>): string {
  const value = data.get(FIELD);
  if (typeof value !== "string") {
    return "";
  }
  return value.trim();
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

export function PlainComposer(parts: PlainComposerParts): ReactNode {
  const { busy, onSend } = parts;
  const form = useRef<HTMLFormElement>(null);
  const handleSubmit = useCallback(
    (event: Submitted) => {
      event.preventDefault();
      const shown = form.current;
      if (shown === null || busy) {
        return;
      }
      const text = textOf(new FormData(shown));
      if (text !== "") {
        onSend(text);
        shown.reset();
      }
    },
    [busy, onSend],
  );
  return (
    <form
      aria-label={parts.label}
      className="mx-auto w-full max-w-[860px] shrink-0 px-[18px] pb-[12px] max-md:px-[8px]"
      onSubmit={handleSubmit}
      ref={form}
    >
      <div className="flex items-end gap-[8px] rounded-[12px] border bg-background p-[8px] focus-within:ring-2 focus-within:ring-ring">
        <textarea
          aria-label={parts.label}
          className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-[6px] py-[6px] text-[14px] outline-none [field-sizing:content] read-only:opacity-60 max-md:text-[16px]"
          readOnly={parts.busy}
          name={FIELD}
          onKeyDown={handleKeyDown}
          placeholder={parts.placeholder}
          rows={1}
        />
        <button
          className="shrink-0 rounded-[8px] bg-foreground px-[12px] py-[8px] text-[13px] font-medium text-background transition-[opacity,scale] duration-150 ease-out enabled:active:scale-[0.96] disabled:opacity-50"
          disabled={parts.busy}
          type="submit"
        >
          {parts.send}
        </button>
      </div>
      <p className="mt-[4px] text-[11.5px] text-faint">{parts.hint}</p>
    </form>
  );
}
