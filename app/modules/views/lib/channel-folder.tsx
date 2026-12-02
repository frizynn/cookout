import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ChannelSection } from "./channel-sections.ts";
import { FolderHeader } from "./folder-header.tsx";
import { FolderRows } from "./folder-rows.tsx";
import type { FolderRowsProps } from "./folder-rows.tsx";
import { NO_COUNTS } from "../../unread/index.ts";
import type { ReactNode } from "react";
import { fadedMark } from "./drop-mark.ts";
import { hasUnread } from "./unread-counts.ts";

interface ChannelFolderProps extends Omit<FolderRowsProps, "channels"> {
  readonly section: ChannelSection;
  readonly view: ChannelLayoutView;
}

export function ChannelFolderItem(props: ChannelFolderProps): ReactNode {
  const { counts, drag, section, view } = props;
  const { folder } = section;
  if (folder === null) {
    return null;
  }
  const closed = view.closed.has(folder.id);
  const marked = section.channels.some((channel) => hasUnread(counts.get(channel) ?? NO_COUNTS));
  return (
    <li
      className={`flex flex-col not-first:before:mx-[8px] not-first:before:my-[2px] not-first:before:h-px not-first:before:bg-border ${fadedMark({ key: `folder:${folder.id}`, shown: drag.shown })}`}
    >
      <FolderHeader drag={drag} folder={folder} marked={marked} view={view} />
      {!closed && (
        <ul aria-label={folder.name} className="flex flex-col">
          <FolderRows
            actions={props.actions}
            channels={section.channels}
            counts={counts}
            drag={drag}
            open={props.open}
          />
        </ul>
      )}
    </li>
  );
}

export type { ChannelFolderProps };
