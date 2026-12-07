import type { KeyboardEvent, ReactNode, SubmitEvent } from "react";
import { useCallback, useId, useRef } from "react";
import { PlainComposerFoot } from "./plain-composer-foot.tsx";

interface PlainComposerParts {
  readonly label: string;
  readonly placeholder: string;
  readonly hint: string;
  readonly send: string;
  readonly busy: boolean;
  readonly chips: readonly string[];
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
  const hint = useId();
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
      className="mx-auto w-full max-w-[860px] shrink-0 px-[20px] pb-[16px] max-md:px-[8px] max-md:pb-[8px]"
      onSubmit={handleSubmit}
      ref={form}
    >
      <div className="flex flex-col gap-[8px] rounded-[16px] border bg-background px-[12px] pt-[12px] pb-[8px] focus-within:ring-2 focus-within:ring-ring">
        <textarea
          aria-describedby={hint}
          aria-label={parts.label}
          className="max-h-[200px] min-h-[24px] resize-none bg-transparent px-[4px] py-[2px] text-[14px] leading-[1.5] outline-none [field-sizing:content] placeholder:text-faint read-only:opacity-60 max-md:text-[16px]"
          readOnly={parts.busy}
          name={FIELD}
          onKeyDown={handleKeyDown}
          placeholder={parts.placeholder}
          rows={1}
        />
        <PlainComposerFoot busy={parts.busy} chips={parts.chips} send={parts.send} />
      </div>
      <p className="sr-only" id={hint}>
        {parts.hint}
      </p>
    </form>
  );
}
