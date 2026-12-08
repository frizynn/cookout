import type { HostedOwnSkill } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { RowSelect } from "../../design-system/controls.tsx";
import { SCOPES } from "./hosted-skill-scopes.ts";
import { SettingsCard } from "../../design-system/agent-page.tsx";
import { useCallback } from "react";

const TEXT = { label: "Quién la tiene", scope: (slug: string) => `Quién tiene ${slug}` } as const;

interface HostedSkillScopeProps {
  readonly view: HostedView;
  readonly skill: HostedOwnSkill;
}

export function HostedSkillScope(props: HostedSkillScopeProps): ReactNode {
  const { skill, view } = props;
  const { store } = view;
  const target = skill.slug;
  const handleScope = useCallback(
    (scope: string) => {
      store.change({ action: "skill-scope", fields: { scope }, target });
    },
    [store, target],
  );
  return (
    <SettingsCard title="">
      <div className="flex min-h-[52px] items-center justify-between gap-[12px] px-[10px] py-[6px] text-[13.5px] font-medium">
        {TEXT.label}
        <RowSelect label={TEXT.scope(target)} onEdit={handleScope} options={SCOPES} value={skill.scope} />
      </div>
    </SettingsCard>
  );
}
