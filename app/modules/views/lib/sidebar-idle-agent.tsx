import { IconActionButton } from "../../design-system/controls.tsx";
import type { Layout } from "../../layout/index.ts";
import { NavIdentityLink } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { useCallback } from "react";
import { useProfileHref } from "./profile-base.ts";

const TEXT = {
  deactivate: (name: string) => `Desactivar ${name}`,
  delete: (name: string) => `Borrar ${name}`,
} as const;

interface SidebarIdleAgentProps {
  readonly agent: SidebarAgent;
  readonly layout: Layout;
}

export function SidebarIdleAgent(props: SidebarIdleAgentProps): ReactNode {
  const { agent, layout } = props;
  const profileOf = useProfileHref();
  const { name } = agent;
  const handleDeactivate = useCallback(() => {
    layout.askTidy({ action: "deactivate", name });
  }, [layout, name]);
  const handleDelete = useCallback(() => {
    layout.askTidy({ action: "delete", name });
  }, [layout, name]);
  return (
    <NavIdentityLink
      detail={agent.detail}
      href={profileOf(name)}
      name={name}
      presence={agent.presence}
      shown={agent.shown}
    >
      <IconActionButton icon="pause" label={TEXT.deactivate(agent.shown)} onClick={handleDeactivate} />
      <IconActionButton icon="delete" label={TEXT.delete(agent.shown)} onClick={handleDelete} />
    </NavIdentityLink>
  );
}
