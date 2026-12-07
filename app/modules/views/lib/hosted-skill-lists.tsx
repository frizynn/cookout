import { HostedNewButton } from "./hosted-new-button.tsx";
import { HostedOwnSkillRow } from "./hosted-own-skill-row.tsx";
import { HostedSkillForms } from "./hosted-skill-forms.tsx";
import type { HostedSkills } from "../../agent-sessions/hosted-agents.ts";
import { HostedUsedSkillRow } from "./hosted-used-skill-row.tsx";
import type { HostedView } from "./use-hosted.ts";
import { PanelGroup } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = {
  add: "Skill propia nueva",
  none: "Ninguna todavía.",
  own: "Skills propias",
  used: "Skills del catálogo que usa",
} as const;
const NONE = 0;

interface HostedSkillListsProps {
  readonly view: HostedView;
  readonly skills: HostedSkills;
}

export function HostedSkillLists(props: HostedSkillListsProps): ReactNode {
  const { skills, view } = props;
  return (
    <>
      <PanelGroup label={TEXT.used}>
        {skills.using.length === NONE && <p className="px-[8px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {skills.using.map((skill) => (
          <HostedUsedSkillRow key={skill.slug} skill={skill} view={view} />
        ))}
      </PanelGroup>
      <HostedNewButton form="skill" label={TEXT.add} view={view} />
      <PanelGroup label={TEXT.own}>
        {skills.own.length === NONE && <p className="px-[8px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {skills.own.map((skill) => (
          <HostedOwnSkillRow key={skill.slug} skill={skill} view={view} />
        ))}
      </PanelGroup>
      <HostedSkillForms key={String(view.state.changed)} skills={skills} view={view} />
    </>
  );
}
