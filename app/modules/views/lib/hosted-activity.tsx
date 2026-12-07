import { Page, PanelGroup } from "../../design-system/layout.tsx";
import { HostedActivityRow } from "./hosted-activity-row.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { label: "Activity", list: "Newest first", none: "Nothing yet." } as const;
const NONE = 0;

interface HostedActivityViewProps {
  readonly view: HostedView;
}

export function HostedActivityView(props: HostedActivityViewProps): ReactNode {
  const { view } = props;
  const lines = view.activity;
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      <PanelGroup label={TEXT.list}>
        {lines.length === NONE && <p className="px-[8px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {lines.map((line) => (
          <HostedActivityRow key={`${line.kind}-${line.ref}`} line={line} view={view} />
        ))}
      </PanelGroup>
    </Page>
  );
}
