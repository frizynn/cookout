import type { MouseEvent, ReactNode } from "react";
import { NavSessionRow } from "../../design-system/layout.tsx";
import type { SessionDragShown } from "./use-session-drag.ts";
import type { SessionRow } from "./use-host-sessions.ts";
import { sessionDropMark } from "./session-marks.ts";
import { useMemo } from "react";

interface SessionFolderRowProps {
  readonly row: SessionRow;
  readonly shown: SessionDragShown;
  readonly onRowDown: (event: MouseEvent<HTMLElement>) => void;
}

export function SessionFolderRow(props: SessionFolderRowProps): ReactNode {
  const { onRowDown, row, shown } = props;
  const drop = useMemo(
    () => ({
      key: row.drop,
      mark: sessionDropMark({ key: row.drop, kind: "session", shown }),
      onPointerDown: onRowDown,
    }),
    [onRowDown, row.drop, shown],
  );
  return (
    <NavSessionRow
      background={row.background}
      current={row.current}
      detail={row.detail}
      drop={drop}
      href={row.href}
      shown={row.shown}
      state={row.state}
      tone={row.tone}
    />
  );
}
