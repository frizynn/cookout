import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { LoginLinkShown } from "./login-link-shown.tsx";
import { ManageButtons } from "./manage-buttons.tsx";
import type { ReactNode } from "react";
import { TransferForm } from "./transfer-form.tsx";

interface ManageActionsProps {
  readonly actions: IdentityActions;
  readonly identity: Identity;
  readonly listed: readonly Identity[];
  readonly transfer: boolean;
}

export function ManageActions(props: ManageActionsProps): ReactNode {
  const { actions, identity } = props;
  return (
    <>
      <ManageButtons actions={actions} identity={identity} />
      {identity.kind === "human" && <LoginLinkShown actions={actions} name={identity.name} />}
      {props.transfer && <TransferForm actions={actions} agent={identity} listed={props.listed} />}
    </>
  );
}
