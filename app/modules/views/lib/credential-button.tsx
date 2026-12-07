import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { LoginLinkButton } from "./login-link-button.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { detail: "A one-use link to log in on another device", title: "Login link" } as const;

interface CredentialButtonProps {
  readonly actions: IdentityActions;
  readonly identity: Identity;
}

export function CredentialButton(props: CredentialButtonProps): ReactNode {
  const { actions, identity } = props;
  if (identity.deactivated === true || identity.kind === "agent") {
    return null;
  }
  return (
    <PanelRow detail={TEXT.detail} title={TEXT.title} wraps>
      <LoginLinkButton actions={actions} />
    </PanelRow>
  );
}
