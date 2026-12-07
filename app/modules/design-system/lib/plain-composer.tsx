import type { ReactNode, SubmitEvent } from "react";
import { useCallback, useId, useRef } from "react";
import { PlainComposerField } from "./plain-composer-field.tsx";
import { PlainComposerFoot } from "./plain-composer-foot.tsx";

interface PlainComposerParts {
  readonly label: string;
  readonly placeholder: string;
  readonly hint: string;
  readonly send: string;
  readonly busy: boolean;
  readonly chips: readonly string[];
  readonly stop?: string;
  readonly onStop?: (() => void) | null;
  readonly children?: ReactNode;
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

export function PlainComposer(parts: PlainComposerParts): ReactNode {
  const { busy, onSend } = parts;
  const handleStop = parts.onStop ?? null;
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
        <PlainComposerField busy={busy} hint={hint} label={parts.label} name={FIELD} placeholder={parts.placeholder} />
        <PlainComposerFoot
          busy={busy}
          chips={parts.chips}
          onStop={handleStop}
          send={parts.send}
          stop={parts.stop ?? ""}
        >
          {parts.children}
        </PlainComposerFoot>
      </div>
      <p className="sr-only" id={hint}>
        {parts.hint}
      </p>
    </form>
  );
}
