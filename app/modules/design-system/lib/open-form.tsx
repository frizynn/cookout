import type { ReactNode, SubmitEvent } from "react";
import { useCallback, useRef } from "react";
import { PRESS } from "./hover-look.ts";

interface OpenFormParts {
  readonly label: string;
  readonly submit: string;
  readonly busy: boolean;
  readonly onSubmit: (values: Readonly<Record<string, string>>) => void;
  readonly children: ReactNode;
}

type Submitted = Readonly<Pick<SubmitEvent<HTMLFormElement>, "preventDefault">>;

function valuesOf(data: Readonly<FormData>): Readonly<Record<string, string>> {
  const values: Record<string, string> = {};
  for (const [name, value] of data) {
    if (typeof value === "string") {
      values[name] = value.trim();
    }
  }
  return values;
}

export function OpenForm(parts: OpenFormParts): ReactNode {
  const { onSubmit } = parts;
  const form = useRef<HTMLFormElement>(null);
  const handleSubmit = useCallback(
    (event: Submitted) => {
      event.preventDefault();
      if (form.current !== null) {
        onSubmit(valuesOf(new FormData(form.current)));
      }
    },
    [onSubmit],
  );
  return (
    <form
      aria-label={parts.label}
      className="flex flex-col gap-[12px] rounded-[14px] border bg-raised p-[14px]"
      onSubmit={handleSubmit}
      ref={form}
    >
      {parts.children}
      <button
        className={`${PRESS} self-end rounded-[8px] bg-foreground px-[14px] py-[7px] text-[13px] font-medium text-background enabled:hover:opacity-85 disabled:opacity-50`}
        disabled={parts.busy}
        type="submit"
      >
        {parts.submit}
      </button>
    </form>
  );
}
