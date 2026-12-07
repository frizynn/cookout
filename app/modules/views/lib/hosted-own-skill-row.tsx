import { IconActionButton, RowSelect } from "../../design-system/controls.tsx";
import { ActionRow } from "../../design-system/layout.tsx";
import type { HostedOwnSkill } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const SCOPES = [
  { label: "Sólo este bot", value: "agent" },
  { label: "Todos los bots", value: "agents" },
  { label: "Todos los bots y las sesiones del servidor", value: "host" },
] as const;

const TEXT = { open: "Abrir", scope: (slug: string) => `Quién tiene ${slug}` } as const;

interface HostedOwnSkillRowProps {
  readonly view: HostedView;
  readonly skill: HostedOwnSkill;
}

export function HostedOwnSkillRow(props: HostedOwnSkillRowProps): ReactNode {
  const { skill, view } = props;
  const { store } = view;
  const target = skill.slug;
  const handleScope = useCallback(
    (scope: string) => {
      store.change({ action: "skill-scope", fields: { scope }, target });
    },
    [store, target],
  );
  const handleOpen = useCallback(() => {
    store.read("skill", target);
  }, [store, target]);
  return (
    <ActionRow detail={skill.description ?? skill.slug} title={skill.title || skill.slug}>
      <IconActionButton icon="open" label={TEXT.open} onClick={handleOpen} />
      <RowSelect label={TEXT.scope(skill.slug)} onEdit={handleScope} options={SCOPES} value={skill.scope} />
    </ActionRow>
  );
}
