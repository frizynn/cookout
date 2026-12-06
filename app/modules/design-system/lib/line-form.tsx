import type { ChangeEvent, ReactNode } from "react";
import { useCallback, useId } from "react";
import { FIELD } from "./field-look.ts";
import { LineFormChoice } from "./line-form-choice.tsx";
import { LineFormSave } from "./line-form-save.tsx";
import type { RowSelectParts } from "./row-select.tsx";
import { SECONDARY_BUTTON } from "./button-look.ts";
import { useFocusOnOpen } from "./focus-on-open.ts";

interface LineFormParts {
  readonly label: string;
  readonly field: string;
  readonly value: string;
  readonly saving: boolean;
  readonly onEdit: (text: string) => void;
  readonly onSubmit: () => void;
  readonly submit?: string;
  readonly submitLast?: boolean;
  readonly bare?: boolean;
  readonly focused?: boolean | undefined;
  readonly onCancel?: (() => void) | undefined;
  readonly choice?: RowSelectParts | null;
  readonly children?: ReactNode;
}

const SAVE = "Save";
const CANCEL = "Cancel";

function savesInline(parts: LineFormParts): boolean {
  return parts.submitLast !== true && parts.bare !== true;
}

export function LineForm(parts: LineFormParts): ReactNode {
  const { onEdit, onSubmit } = parts;
  const handleCancel = parts.onCancel;
  const id = useId();
  const submit = parts.submit ?? SAVE;
  const inline = savesInline(parts);
  const box = useFocusOnOpen<HTMLInputElement>(parts.focused === true);
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  const submitted = useCallback(() => {
    onSubmit();
  }, [onSubmit]);
  return (
    <form action={submitted} aria-label={parts.label} className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-foreground max-md:text-[13px]" htmlFor={id}>
        {parts.field}
      </label>
      <span className="flex flex-wrap gap-2">
        <input
          autoComplete="off"
          className={`min-w-[10rem] flex-1 ${FIELD}`}
          id={id}
          onChange={handleChange}
          ref={box}
          spellCheck={false}
          type="text"
          value={parts.value}
        />
        <LineFormChoice choice={parts.choice} />
        {inline && <LineFormSave below={false} saving={parts.saving} submit={submit} />}
        {typeof handleCancel === "function" && (
          <button className={SECONDARY_BUTTON} onClick={handleCancel} type="button">
            {CANCEL}
          </button>
        )}
      </span>
      {parts.children}
      {parts.submitLast === true && <LineFormSave below saving={parts.saving} submit={submit} />}
    </form>
  );
}
