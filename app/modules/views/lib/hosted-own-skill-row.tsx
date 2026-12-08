import type { HostedOwnSkill } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { ListRow } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { scopeLabel } from "./hosted-skill-scopes.ts";
import { useCallback } from "react";

const TEXT = { open: (name: string) => `Abrir ${name}` } as const;
const SEPARATOR = " · ";

interface HostedOwnSkillRowProps {
  readonly view: HostedView;
  readonly skill: HostedOwnSkill;
}

export function HostedOwnSkillRow(props: HostedOwnSkillRowProps): ReactNode {
  const { skill, view } = props;
  const { store } = view;
  const handleOpen = useCallback(
    (target: string) => {
      store.read("skill", target);
    },
    [store],
  );
  const detail = [scopeLabel(skill.scope), skill.description ?? ""].filter((part) => part !== "").join(SEPARATOR);
  return (
    <ListRow
      detail={detail}
      icon="sparkle"
      label={TEXT.open(skill.slug)}
      onOpen={handleOpen}
      title={skill.title || skill.slug}
      value={skill.slug}
    />
  );
}
