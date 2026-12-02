import type { MouseEvent, ReactNode } from "react";
import { dropMark, intoMark } from "./drop-mark.ts";
import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import { FolderActions } from "./folder-actions.tsx";
import { FolderNameField } from "./folder-name-field.tsx";
import { FolderToggle } from "./folder-toggle.tsx";
import { useCallback } from "react";

interface FolderHeaderProps {
  readonly folder: ChannelFolder;
  readonly drag: ChannelDrag;
  readonly view: ChannelLayoutView;
  readonly marked: boolean;
}

export function FolderHeader(props: FolderHeaderProps): ReactNode {
  const { drag, folder, view } = props;
  const renaming = view.renaming === folder.id;
  const key = `folder:${folder.id}`;
  const handleToggle = view.toggle;
  const handlePointerDown = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      drag.press({ folder: folder.id, kind: "folder" }, event);
    },
    [drag, folder],
  );
  return (
    <div
      className={`group/folder flex items-center rounded-md ${intoMark({ key, shown: drag.shown })} ${dropMark({ key, kind: "folder", shown: drag.shown })}`}
      data-drop={key}
    >
      {renaming && (
        <span className="mx-2 flex flex-1 py-0.5">
          <FolderNameField focused folder={folder} view={view} />
        </span>
      )}
      {!renaming && (
        <FolderToggle
          folder={folder}
          marked={props.marked}
          onPointerDown={handlePointerDown}
          onToggle={handleToggle}
          open={!view.closed.has(folder.id)}
        />
      )}
      {!renaming && <FolderActions folder={folder} view={view} />}
    </div>
  );
}
