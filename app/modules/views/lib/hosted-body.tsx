import { HostedActivityView } from "./hosted-activity.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import { HostedSettingsBody } from "./hosted-settings-body.tsx";
import type { HostedView } from "./use-hosted.ts";
import { Page } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { activity: "Actividad", settings: "Nuevo bot" } as const;

interface HostedBodyProps {
  readonly view: HostedView;
}

function labelOf(activity: boolean): string {
  if (activity) {
    return TEXT.activity;
  }
  return TEXT.settings;
}

export function HostedBody(props: HostedBodyProps): ReactNode {
  const { view } = props;
  const activity = view.route.section === "activity";
  return (
    <Page label={labelOf(activity)}>
      <HostedNotices view={view} />
      {activity && <HostedActivityView view={view} />}
      {!activity && view.page !== null && <HostedSettingsBody page={view.page} view={view} />}
    </Page>
  );
}
