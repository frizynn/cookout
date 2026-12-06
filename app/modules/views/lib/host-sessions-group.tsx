import type { Layout } from "../../layout/index.ts";
import { NavHeading } from "../../design-system/layout.tsx";
import { Pill } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import { SessionFolders } from "./session-folders.tsx";
import { useCallback } from "react";
import { useHostSessions } from "./use-host-sessions.ts";
import { useSessionDrag } from "./use-session-drag.ts";

const TEXT = { label: "Sessions" } as const;
const NONE = 0;

interface HostSessionsGroupProps {
  readonly layout: Layout;
  readonly route: Route;
}

export function HostSessionsGroup(props: HostSessionsGroupProps): ReactNode {
  const { layout } = props;
  const groups = useHostSessions({ layout, route: props.route });
  const drag = useSessionDrag({ groups, sort: layout.sortSessions });
  const handleToggle = useCallback(
    (folder: string) => {
      layout.toggleSessionGroup(folder);
    },
    [layout],
  );
  const count = groups.reduce((sum, group) => sum + group.rows.length, NONE);
  if (count === NONE) {
    return null;
  }
  return (
    <>
      <NavHeading label={TEXT.label}>
        <Pill count={count} label={`${String(count)} sessions`} tone="quiet" />
      </NavHeading>
      <SessionFolders drag={drag} groups={groups} label={TEXT.label} onToggle={handleToggle} />
    </>
  );
}
