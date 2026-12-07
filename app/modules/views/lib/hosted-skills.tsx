import { HostedMissing } from "./hosted-missing.tsx";
import { HostedSkillLists } from "./hosted-skill-lists.tsx";
import { HostedSkillViewer } from "./hosted-skill-viewer.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { what: "las skills" } as const;

interface HostedSkillsViewProps {
  readonly view: HostedView;
}

export function HostedSkillsView(props: HostedSkillsViewProps): ReactNode {
  const { view } = props;
  const { skills } = view;
  return (
    <>
      {view.state.loaded && skills === null && <HostedMissing what={TEXT.what} />}
      <HostedSkillViewer view={view} />
      {skills !== null && <HostedSkillLists skills={skills} view={view} />}
    </>
  );
}
