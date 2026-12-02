import { dropMark, intoMark } from "./drop-mark.ts";
import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import { DragHandle } from "./drag-handle.tsx";
import { FolderDeleteButton } from "./folder-delete-button.tsx";
import { FolderNameField } from "./folder-name-field.tsx";
import type { ReactNode } from "react";
import { useMemo } from "react";

interface FolderEditorProps {
  readonly folder: ChannelFolder;
  readonly drag: ChannelDrag;
  readonly view: ChannelLayoutView;
}

const TEXT = { move: (name: string) => `Move folder ${name}` } as const;

export function FolderEditor(props: FolderEditorProps): ReactNode {
  const { drag, folder } = props;
  const key = `folder:${folder.id}`;
  const dragged = useMemo(() => ({ folder: folder.id, kind: "folder" as const }), [folder]);
  return (
    <div
      className={`mx-2 flex items-center gap-1 rounded-md py-0.5 pr-1 ${intoMark({ key, shown: drag.shown })} ${dropMark({ key, kind: "folder", shown: drag.shown })}`}
      data-drop={key}
    >
      <DragHandle dragged={dragged} label={TEXT.move(folder.name)} start={drag.start} />
      <FolderNameField focused={false} folder={folder} key={folder.name} view={props.view} />
      <FolderDeleteButton folder={folder} view={props.view} />
    </div>
  );
}
