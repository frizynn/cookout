import type { HostedOwnSkill, HostedSkills } from "../../agent-sessions/hosted-agents.ts";
import { HostedSkillEditor } from "./hosted-skill-editor.tsx";
import { HostedSkillReader } from "./hosted-skill-reader.tsx";
import type { HostedView } from "./use-hosted.ts";
import { PanelBack } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";

const TEXT = { back: "Skills", new: "Skill nueva" } as const;

interface HostedSkillDetailProps {
  readonly view: HostedView;
  readonly skills: HostedSkills;
}

interface Opened {
  readonly slug: string;
  readonly text: string;
}

function openedOf(view: HostedView): Opened | null {
  const { file } = view.state;
  if (file === null) {
    return null;
  }
  if (file.of !== "skill") {
    return null;
  }
  return { slug: file.name, text: file.text };
}

function ownOf(skills: HostedSkills, opened: Opened | null): HostedOwnSkill | null {
  if (opened === null) {
    return null;
  }
  return skills.own.find((skill) => skill.slug === opened.slug) ?? null;
}

function titleOf(opened: Opened | null): string {
  if (opened === null) {
    return TEXT.new;
  }
  return opened.slug;
}

export function HostedSkillDetail(props: HostedSkillDetailProps): ReactNode {
  const { skills, view } = props;
  const opened = openedOf(view);
  const own = ownOf(skills, opened);
  const handleBack = view.store.closeFile;
  return (
    <div className="flex flex-1 flex-col gap-[8px] motion-safe:animate-push-in">
      <PanelBack back={TEXT.back} onBack={handleBack} title={titleOf(opened)} />
      {opened !== null && own === null && <HostedSkillReader opened={opened} skills={skills} view={view} />}
      {(opened === null || own !== null) && <HostedSkillEditor opened={opened} own={own} view={view} />}
    </div>
  );
}
