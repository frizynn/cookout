import { CredentialButton } from "./credential-button.tsx";
import { FeederButton } from "./feeder-button.tsx";
import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import type { ReactNode } from "react";

interface ManageButtonsProps {
  readonly actions: IdentityActions;
  readonly identity: Identity;
}

export function ManageButtons({ actions, identity }: ManageButtonsProps): ReactNode {
  const active = identity.deactivated !== true;
  return (
    <>
      <CredentialButton actions={actions} identity={identity} />
      {active && identity.kind === "agent" && <FeederButton actions={actions} agent={identity} />}
    </>
  );
}
