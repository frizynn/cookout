import { useCallback, useSyncExternalStore } from "react";
import { Alert } from "../../design-system/content.tsx";
import type { DisplayNameDraft } from "../../composer/index.ts";
import { LineForm } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

interface DisplayNameFieldProps {
  readonly draft: DisplayNameDraft;
  readonly field: string;
  readonly label: string;
  readonly saved: string | null;
  readonly focused?: boolean;
  readonly bare?: boolean;
  readonly onCancel?: () => void;
}

export function DisplayNameField(props: DisplayNameFieldProps): ReactNode {
  const { draft } = props;
  const state = useSyncExternalStore(draft.subscribe, draft.snapshot);
  const handleEdit = draft.edit;
  const { save } = state;
  const value = state.text ?? props.saved ?? "";
  const handleSave = useCallback(() => {
    draft.save(value);
  }, [draft, value]);
  return (
    <LineForm
      bare={props.bare === true}
      field={props.field}
      focused={props.focused}
      label={props.label}
      onCancel={props.onCancel}
      onEdit={handleEdit}
      onSubmit={handleSave}
      saving={save.status === "saving"}
      value={value}
    >
      {save.status === "failed" && <Alert>{`Couldn't save the display name (${save.code}): ${save.message}`}</Alert>}
    </LineForm>
  );
}
