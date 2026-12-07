import { ActionRow } from "../../design-system/layout.tsx";
import type { HostedSkill } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = { read: "Leer su SKILL.md", remove: "Dejar de usarla" } as const;
const EMPTY = {} as const;

interface HostedUsedSkillRowProps {
  readonly view: HostedView;
  readonly skill: HostedSkill;
}

export function HostedUsedSkillRow(props: HostedUsedSkillRowProps): ReactNode {
  const { skill, view } = props;
  const { store } = view;
  const target = skill.slug;
  const handleRemove = useCallback(() => {
    store.change({ action: "skill-remove", fields: EMPTY, target });
  }, [store, target]);
  const handleRead = useCallback(() => {
    store.read("skill", target);
  }, [store, target]);
  return (
    <ActionRow detail={skill.description ?? skill.slug} title={skill.title || skill.slug}>
      <IconActionButton icon="open" label={TEXT.read} onClick={handleRead} />
      <IconActionButton icon="delete" label={TEXT.remove} onClick={handleRemove} />
    </ActionRow>
  );
}
