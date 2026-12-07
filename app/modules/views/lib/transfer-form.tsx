import { heirsOf, ownerOf } from "./transfer-choices.ts";
import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import { PickForm } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = {
  detail: "Owned by",
  field: "New owner",
  none: "Pick a person",
  submit: "Transfer",
  title: "Transfer",
} as const;

interface TransferFormProps {
  readonly actions: IdentityActions;
  readonly agent: Identity;
  readonly listed: readonly Identity[];
}

export function TransferForm(props: TransferFormProps): ReactNode {
  const { actions, agent } = props;
  const state = useSyncExternalStore(actions.subscribe, actions.snapshot);
  const handleEdit = actions.editTransfer;
  const handleTransfer = actions.ask.transfer;
  return (
    <>
      <PanelRow detail={`${TEXT.detail} @${ownerOf(agent) ?? ""}`} title={TEXT.title} wraps />
      <PickForm
        field={TEXT.field}
        label={`Transfer @${agent.name}`}
        onEdit={handleEdit}
        onSubmit={handleTransfer}
        options={heirsOf({ agent, listed: props.listed })}
        placeholder={TEXT.none}
        saving={state.action.status === "sending"}
        submit={TEXT.submit}
        value={state.transferTo}
      />
    </>
  );
}
