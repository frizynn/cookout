import { useCallback, useId } from "react";
import type { PickFormOption } from "./pick-form-select.tsx";
import { PickFormSelect } from "./pick-form-select.tsx";
import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import { useKeptFocus } from "./use-kept-focus.ts";

const NONE = "";

interface PickFormParts {
  readonly label: string;
  readonly field: string;
  readonly placeholder: string;
  readonly value: string;
  readonly options: readonly PickFormOption[];
  readonly saving: boolean;
  readonly submit: string;
  readonly onEdit: (value: string) => void;
  readonly onSubmit: () => void;
}

export function PickForm(parts: PickFormParts): ReactNode {
  const { onSubmit, value } = parts;
  const handleEdit = parts.onEdit;
  const id = useId();
  useKeptFocus(parts.saving);
  const submitted = useCallback(() => {
    if (value !== NONE) {
      onSubmit();
    }
  }, [onSubmit, value]);
  return (
    <form action={submitted} aria-label={parts.label} className="flex flex-col gap-1.5">
      <label className="text-[12px] leading-[1.4] text-faint" htmlFor={id}>
        {parts.field}
      </label>
      <span className="flex gap-2">
        <PickFormSelect
          control={id}
          none={NONE}
          onEdit={handleEdit}
          options={parts.options}
          placeholder={parts.placeholder}
          value={value}
        />
        <button className={SECONDARY_BUTTON} disabled={parts.saving} type="submit">
          {parts.submit}
        </button>
      </span>
    </form>
  );
}
