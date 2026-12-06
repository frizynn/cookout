import type { ChangeEvent, KeyboardEvent, ReactNode } from "react";
import { useCallback, useId } from "react";
import { AreaCancel } from "./area-cancel.tsx";
import { AreaSave } from "./area-save.tsx";
import { FIELD } from "./field-look.ts";
import { useFocusOnOpen } from "./focus-on-open.ts";

interface AreaFormParts {
  readonly label: string;
  readonly field: string;
  readonly value: string;
  readonly limit: number;
  readonly saving: boolean;
  readonly onEdit: (text: string) => void;
  readonly onSubmit: () => void;
  readonly bare?: boolean;
  readonly focused?: boolean;
  readonly onCancel?: (() => void) | undefined;
  readonly children?: ReactNode;
}

const ROWS = 4;

function savesOn(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
  return event.key === "Enter" && (event.ctrlKey || event.metaKey);
}

export function AreaForm(parts: AreaFormParts): ReactNode {
  const { onEdit, onSubmit } = parts;
  const id = useId();
  const box = useFocusOnOpen<HTMLTextAreaElement>(parts.focused === true);
  const handleCancel = parts.onCancel;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLTextAreaElement>) => {
    const { form } = event.currentTarget;
    if (!savesOn(event) || form === null) {
      return;
    }
    event.preventDefault();
    form.requestSubmit();
  }, []);
  const submitted = useCallback(() => {
    onSubmit();
  }, [onSubmit]);
  return (
    <form action={submitted} aria-label={parts.label} className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-foreground max-md:text-[13px]" htmlFor={id}>
        {parts.field}
      </label>
      <textarea
        className={`field-sizing-content min-w-0 resize-none ${FIELD}`}
        id={id}
        maxLength={parts.limit}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        ref={box}
        rows={ROWS}
        value={parts.value}
      />
      <span className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground tabular-nums">{`${String(parts.value.length)}/${String(parts.limit)}`}</span>
        <AreaCancel onCancel={handleCancel} />
        {parts.bare !== true && <AreaSave saving={parts.saving} />}
      </span>
      {parts.children}
    </form>
  );
}
