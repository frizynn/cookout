import { HostedMissing } from "./hosted-missing.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import { HostedSkillLists } from "./hosted-skill-lists.tsx";
import { HostedSkillViewer } from "./hosted-skill-viewer.tsx";
import type { HostedView } from "./use-hosted.ts";
import { Page } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Skills", what: "skills" } as const;

interface HostedSkillsViewProps {
  readonly view: HostedView;
}

export function HostedSkillsView(props: HostedSkillsViewProps): ReactNode {
  const { view } = props;
  const { skills } = view;
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      {view.state.loaded && skills === null && <HostedMissing what={TEXT.what} />}
      <HostedSkillViewer view={view} />
      {skills !== null && <HostedSkillLists skills={skills} view={view} />}
    </Page>
  );
}
