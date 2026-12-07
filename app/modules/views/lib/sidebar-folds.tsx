import { NavFold, NavHostedRow } from "../../design-system/layout.tsx";
import type { HostedRow } from "./use-hosted-agents.ts";
import type { ReactNode } from "react";

const TEXT = { notices: "Avisos automáticos" } as const;
const NONE = 0;

interface SidebarFoldsProps {
  readonly notices: readonly HostedRow[];
}

export function SidebarFolds(props: SidebarFoldsProps): ReactNode {
  const { notices } = props;
  if (notices.length === NONE) {
    return null;
  }
  return (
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
  );
}
