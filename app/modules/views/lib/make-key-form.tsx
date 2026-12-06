import { useMemo, useSyncExternalStore } from "react";
import type { AgentKeys } from "../../composer/index.ts";
import { Alert } from "../../design-system/content.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import { LineForm } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { makingAlert } from "./key-words.ts";

const TEXT = { expiry: "Expires in", field: "Key name" } as const;

const EXPIRIES = [
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
  { label: "Never", value: "" },
] as const;

interface MakeKeyFormProps {
  readonly keys: AgentKeys;
  readonly name: IdentityName;
  readonly onCancel: () => void;
}

export function MakeKeyForm(props: MakeKeyFormProps): ReactNode {
  const { keys } = props;
  const state = useSyncExternalStore(keys.subscribe, keys.snapshot);
  const handleEditName = keys.editName;
  const handleEditExpiry = keys.editExpiry;
  const handleMake = keys.make;
  const handleCancel = props.onCancel;
  const failed = makingAlert(state);
  const choice = useMemo(
    () => ({ label: TEXT.expiry, onEdit: handleEditExpiry, options: EXPIRIES, value: state.expiresIn }),
    [handleEditExpiry, state.expiresIn],
  );
  return (
    <LineForm
      choice={choice}
      field={TEXT.field}
      focused
      label={`Make a key for @${props.name}`}
      onCancel={handleCancel}
      onEdit={handleEditName}
      onSubmit={handleMake}
      saving={state.making.status === "sending"}
      value={state.keyName}
    >
      {failed !== null && <Alert>{failed}</Alert>}
    </LineForm>
  );
}
