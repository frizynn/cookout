import { AgentSubhead, PanelButton, SettingsCard } from "../../design-system/agent-page.tsx";
import { HostedCatalogRow } from "./hosted-catalog-row.tsx";
import { HostedOwnSkillRow } from "./hosted-own-skill-row.tsx";
import type { HostedSkills } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  add: "Nueva skill",
  available: "Catálogo",
  heading: "Skills",
  none: "Ninguna todavía.",
  own: "Propias",
  used: "En uso",
} as const;
const NONE = 0;

interface HostedSkillListsProps {
  readonly view: HostedView;
  readonly skills: HostedSkills;
}

export function HostedSkillLists(props: HostedSkillListsProps): ReactNode {
  const { skills, view } = props;
  const { store } = view;
  const handleNew = useCallback(() => {
    store.draft("skill");
  }, [store]);
  return (
    <div className="flex flex-col gap-[16px]">
      <AgentSubhead title={TEXT.heading}>
        <PanelButton icon="plus" label={TEXT.add} onClick={handleNew} tone="primary" />
      </AgentSubhead>
      <SettingsCard count={skills.using.length} title={TEXT.used}>
        {skills.using.length === NONE && <p className="px-[10px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {skills.using.map((skill) => (
          <HostedCatalogRow key={skill.slug} on skill={skill} view={view} />
        ))}
      </SettingsCard>
      {skills.own.length > NONE && (
        <SettingsCard count={skills.own.length} title={TEXT.own}>
          {skills.own.map((skill) => (
            <HostedOwnSkillRow key={skill.slug} skill={skill} view={view} />
          ))}
        </SettingsCard>
      )}
      {skills.available.length > NONE && (
        <SettingsCard count={skills.available.length} title={TEXT.available}>
          {skills.available.map((skill) => (
            <HostedCatalogRow key={skill.slug} on={false} skill={skill} view={view} />
          ))}
        </SettingsCard>
      )}
    </div>
  );
}
