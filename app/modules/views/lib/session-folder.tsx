import { GROUP, SESSION } from "./session-sort.ts";
import type { MouseEvent, ReactNode } from "react";
import { useCallback, useMemo } from "react";
import type { FolderId } from "../../channels/index.ts";
import { FolderToggle } from "./folder-toggle.tsx";
import type { SessionDrag } from "./use-session-drag.ts";
import { SessionFolderRow } from "./session-folder-row.tsx";
import type { SessionsGroup } from "./use-host-sessions.ts";
import { sessionDropMark } from "./session-marks.ts";

interface SessionFolderProps {
  readonly group: SessionsGroup;
  readonly id: FolderId;
  readonly drag: SessionDrag;
  readonly onToggle: (folder: FolderId) => void;
}

export function SessionFolder(props: SessionFolderProps): ReactNode {
  const { drag, group, id } = props;
  const dropKey = `${GROUP}${group.key}`;
  const name = `${group.label} (${String(group.rows.length)})`;
  const folder = useMemo(() => ({ channels: [], id, name }), [id, name]);
  const handlePointerDown = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      drag.press({ key: group.key, kind: "group" }, event);
    },
    [drag, group.key],
  );
  const handleRowDown = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      const key = (event.currentTarget.dataset["drop"] ?? "").slice(SESSION.length);
      drag.press({ group: group.key, key, kind: "session" }, event);
    },
    [drag, group.key],
  );
  return (
    <li className="flex flex-col not-first:before:mx-[8px] not-first:before:my-[2px] not-first:before:h-px not-first:before:bg-border">
      <div
        className={`flex items-center rounded-md ${sessionDropMark({ key: dropKey, kind: "group", shown: drag.shown })}`}
        data-drop={dropKey}
      >
        <FolderToggle
          folder={folder}
          marked={false}
          onPointerDown={handlePointerDown}
          onToggle={props.onToggle}
          open={group.open}
        />
      </div>
      {group.open && (
        <ul aria-label={group.label} className="flex flex-col">
          {group.rows.map((row) => (
            <SessionFolderRow key={row.key} onRowDown={handleRowDown} row={row} shown={drag.shown} />
          ))}
        </ul>
      )}
    </li>
  );
}
