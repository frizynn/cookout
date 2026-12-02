import type { IdentityActions } from "../../composer/index.ts";
import type { IdentityName } from "../../sdk/index.ts";
import { LoginLinkButton } from "./login-link-button.tsx";
import { LoginLinkShown } from "./login-link-shown.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { detail: "A one-use link to log in on another device", title: "Login link" } as const;

interface OwnLoginLinkProps {
  readonly actions: IdentityActions;
  readonly name: IdentityName;
}

export function OwnLoginLink(props: OwnLoginLinkProps): ReactNode {
  const { actions } = props;
  return (
    <>
      <PanelRow detail={TEXT.detail} title={TEXT.title} wraps>
        <LoginLinkButton actions={actions} />
      </PanelRow>
      <LoginLinkShown actions={actions} name={props.name} own />
    </>
  );
}
