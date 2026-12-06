import { NavCard, NavList } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SessionDrag } from "./use-session-drag.ts";
import { SessionFolder } from "./session-folder.tsx";
import type { SessionsGroup } from "./use-host-sessions.ts";
import { isFolderId } from "../../channels/index.ts";

interface SessionFoldersProps {
  readonly groups: readonly SessionsGroup[];
  readonly drag: SessionDrag;
  readonly onToggle: (folder: string) => void;
  readonly label: string;
}

export function SessionFolders(props: SessionFoldersProps): ReactNode {
  const shown: ReactNode[] = [];
  for (const group of props.groups) {
    const { key } = group;
    if (isFolderId(key)) {
      shown.push(<SessionFolder drag={props.drag} group={group} id={key} key={key} onToggle={props.onToggle} />);
    }
  }
  return (
    <NavCard>
      <NavList label={props.label}>{shown}</NavList>
    </NavCard>
  );
}
