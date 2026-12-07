import { HostedMissing } from "./hosted-missing.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import { HostedPermissionsForm } from "./hosted-permissions-form.tsx";
import type { HostedView } from "./use-hosted.ts";
import { Page } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Permissions", what: "permissions" } as const;

interface HostedPermissionsViewProps {
  readonly view: HostedView;
}

export function HostedPermissionsView(props: HostedPermissionsViewProps): ReactNode {
  const { view } = props;
  const { permissions } = view;
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      {view.state.loaded && permissions === null && <HostedMissing what={TEXT.what} />}
      {permissions !== null && <HostedPermissionsForm key={view.state.changed} permissions={permissions} view={view} />}
    </Page>
  );
}
