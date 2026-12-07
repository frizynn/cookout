import { HostedNotices } from "./hosted-notices.tsx";
import { HostedSettingsBody } from "./hosted-settings-body.tsx";
import type { HostedView } from "./use-hosted.ts";
import { Page } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Settings" } as const;

interface HostedSettingsViewProps {
  readonly view: HostedView;
}

export function HostedSettingsView(props: HostedSettingsViewProps): ReactNode {
  const { view } = props;
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      {view.page !== null && <HostedSettingsBody page={view.page} view={view} />}
    </Page>
  );
}
