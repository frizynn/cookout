import type { ReactNode, SubmitEvent } from "react";
import { useCallback, useRef } from "react";
import { FieldsFormLine } from "./fields-form-line.tsx";

interface FormField {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly required: boolean;
}

interface FieldsFormParts {
  readonly label: string;
  readonly fields: readonly FormField[];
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

export function FieldsForm(parts: FieldsFormParts): ReactNode {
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
    <details className="mx-auto mb-[8px] w-full max-w-[824px] rounded-[12px] border px-[14px] py-[10px] max-md:mx-[8px] max-md:w-auto">
      <summary className="cursor-pointer text-[13.5px] font-medium">{parts.label}</summary>
      <form aria-label={parts.label} className="mt-[10px] flex flex-col gap-[10px]" onSubmit={handleSubmit} ref={form}>
        {parts.fields.map((field) => (
          <FieldsFormLine
            key={field.name}
            label={field.label}
            name={field.name}
            required={field.required}
            value={field.value}
          />
        ))}
        {parts.children}
        <button
          className="self-start rounded-[8px] bg-foreground px-[12px] py-[7px] text-[13px] font-medium text-background disabled:opacity-50"
          disabled={parts.busy}
          type="submit"
        >
          {parts.submit}
        </button>
      </form>
    </details>
  );
}
