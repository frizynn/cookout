import type { ChannelActions } from "./use-channel-menu.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { ChannelSection } from "./channel-sections.ts";
import { FolderRows } from "./folder-rows.tsx";
import { FolderToggle } from "./folder-toggle.tsx";
import { NO_COUNTS } from "../../unread/index.ts";
import type { ReactNode } from "react";
import type { UnreadCounts } from "../../unread/index.ts";
import { hasUnread } from "./unread-counts.ts";

interface ChannelFolderProps {
  readonly actions: ChannelActions;
  readonly section: ChannelSection;
  readonly open: ChannelName | null;
  readonly view: ChannelLayoutView;
  readonly counts: ReadonlyMap<ChannelName, UnreadCounts>;
}

export function ChannelFolderItem(props: ChannelFolderProps): ReactNode {
  const { counts, section, view } = props;
  const { folder } = section;
  if (folder === null) {
    return null;
  }
  const closed = view.closed.has(folder.id);
  const marked = section.channels.some((channel) => hasUnread(counts.get(channel) ?? NO_COUNTS));
  const handleToggle = view.toggle;
  return (
    <li className="flex flex-col gap-0.5">
      <FolderToggle folder={folder} marked={marked} onToggle={handleToggle} open={!closed} />
      {!closed && (
        <ul aria-label={folder.name} className="ml-3 flex flex-col gap-0.5">
          <FolderRows actions={props.actions} channels={section.channels} counts={counts} open={props.open} />
        </ul>
      )}
    </li>
  );
}
