import { HostedCatalogRow } from "./hosted-catalog-row.tsx";
import type { HostedSkills } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { SettingsCard } from "../../design-system/agent-page.tsx";
import { useMemo } from "react";

interface HostedSkillReaderProps {
  readonly view: HostedView;
  readonly skills: HostedSkills;
  readonly opened: { readonly slug: string; readonly text: string };
}

const NO_SKILL = { slug: "", title: "" } as const;

export function HostedSkillReader(props: HostedSkillReaderProps): ReactNode {
  const { opened, skills, view } = props;
  const on = skills.using.some((skill) => skill.slug === opened.slug);
  const skill = useMemo(
    () =>
      [...skills.using, ...skills.available].find((found) => found.slug === opened.slug) ?? {
        ...NO_SKILL,
        slug: opened.slug,
      },
    [opened.slug, skills.available, skills.using],
  );
  return (
    <>
      <SettingsCard title="">
        <HostedCatalogRow on={on} skill={skill} view={view} />
      </SettingsCard>
      <pre className="max-h-[60dvh] overflow-auto rounded-[10px] border bg-surface px-[12px] py-[10px] font-mono text-[12.5px] leading-[1.6] whitespace-pre-wrap">
        {opened.text}
      </pre>
    </>
  );
}
