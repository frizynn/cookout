import { NavCardList, NavHeading, NavSessionRow } from "../../design-system/layout.tsx";
import { Pill } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import type { SessionsGroup } from "./use-host-sessions.ts";

const NONE = 0;

interface HostSessionsGroupProps {
  readonly group: SessionsGroup;
}

export function HostSessionsGroup(props: HostSessionsGroupProps): ReactNode {
  const { group } = props;
  if (group.rows.length === NONE) {
    return null;
  }
  return (
    <>
      <NavHeading label={group.label}>
        <Pill count={group.rows.length} label={`${String(group.rows.length)} sessions`} tone="quiet" />
      </NavHeading>
      <NavCardList label={group.label}>
        {group.rows.map((row) => (
          <NavSessionRow busy={row.busy} detail={row.detail} key={row.key} shown={row.shown} state={row.state} />
        ))}
      </NavCardList>
    </>
  );
}
