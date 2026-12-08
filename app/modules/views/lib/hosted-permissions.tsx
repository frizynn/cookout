import { HostedMissing } from "./hosted-missing.tsx";
import { HostedPermissionsForm } from "./hosted-permissions-form.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { what: "its permissions" } as const;

interface HostedPermissionsViewProps {
  readonly view: HostedView;
}

export function HostedPermissionsView(props: HostedPermissionsViewProps): ReactNode {
  const { view } = props;
  const { permissions } = view;
  return (
    <>
      {view.state.loaded && permissions === null && <HostedMissing what={TEXT.what} />}
      {permissions !== null && <HostedPermissionsForm key={view.state.changed} permissions={permissions} view={view} />}
    </>
  );
}
