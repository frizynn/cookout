import { folderSections, looseChannels, sectionKey } from "./channel-sections.ts";
import { ChannelFolderItem } from "./channel-folder.tsx";
import type { ChannelFolderProps } from "./channel-folder.tsx";
import { FolderRows } from "./folder-rows.tsx";
import { LooseDropZone } from "./loose-drop-zone.tsx";
import { NavList } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useChannelDrag } from "./use-channel-drag.ts";

const TEXT = { channels: "Channels" } as const;

type FolderListProps = Omit<ChannelFolderProps, "drag" | "section">;

export function FolderList(props: FolderListProps): ReactNode {
  const { counts, view } = props;
  const drag = useChannelDrag(view);
  return (
    <NavList label={TEXT.channels}>
      {drag.shown.dragged !== null && <LooseDropZone drag={drag} />}
      <FolderRows
        actions={props.actions}
        channels={looseChannels(view.sections)}
        counts={counts}
        drag={drag}
        open={props.open}
      />
      {folderSections(view.sections).map((section) => (
        <ChannelFolderItem
          actions={props.actions}
          counts={counts}
          drag={drag}
          key={sectionKey(section)}
          open={props.open}
          section={section}
          view={view}
        />
      ))}
    </NavList>
  );
}
