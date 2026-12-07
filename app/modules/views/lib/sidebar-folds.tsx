import { NavFold, NavHostedRow } from "../../design-system/layout.tsx";
import type { HostedRow } from "./use-hosted-agents.ts";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { SidebarIdleAgent } from "./sidebar-idle-agent.tsx";
import { SidebarTidyConfirm } from "./sidebar-tidy-confirm.tsx";

const TEXT = { idle: "Inactivos", notices: "Avisos automáticos" } as const;
const NONE = 0;

interface SidebarFoldsProps {
  readonly notices: readonly HostedRow[];
  readonly idle: readonly SidebarAgent[];
  readonly layout: Layout;
}

export function SidebarFolds(props: SidebarFoldsProps): ReactNode {
  const { idle, layout, notices } = props;
  return (
    <>
      {notices.length > NONE && (
        <NavFold count={notices.length} label={TEXT.notices}>
          {notices.map((row) => (
            <NavHostedRow
              current={row.current}
              detail={row.detail}
              face={row.face}
              href={row.href}
              key={row.key}
              shown={row.shown}
              state={row.state}
            />
          ))}
        </NavFold>
      )}
      <SidebarTidyConfirm idle={idle} layout={layout} />
      {idle.length > NONE && (
        <NavFold count={idle.length} label={TEXT.idle}>
          {idle.map((agent) => (
            <SidebarIdleAgent agent={agent} key={agent.name} layout={layout} />
          ))}
        </NavFold>
      )}
    </>
  );
}
