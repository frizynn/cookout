import { NavCardList, NavHostedRow } from "../../design-system/layout.tsx";
import type { HostedGroup } from "./use-hosted-agents.ts";
import { HostedGroupAgents } from "./hosted-group-agents.tsx";
import { HostedHeading } from "./hosted-heading.tsx";
import type { ReactNode } from "react";
import type { SidebarAgent } from "./use-sidebar-agents.ts";

const TEXT = { none: "None yet." } as const;
const NONE = 0;

interface HostedGroupViewProps {
  readonly group: HostedGroup;
  readonly newHref: string | null;
  readonly agents: readonly SidebarAgent[];
}

export function HostedGroupView(props: HostedGroupViewProps): ReactNode {
  const { group, newHref } = props;
  const count = group.rows.length + props.agents.length;
  return (
    <>
      <HostedHeading count={count} label={group.label} newHref={newHref} />
      {count === NONE && <p className="px-[8px] pb-[6px] text-[12.5px] text-faint">{TEXT.none}</p>}
      <NavCardList label={group.label}>
        {group.rows.map((row) => (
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
        <HostedGroupAgents agents={props.agents} />
      </NavCardList>
    </>
  );
}
