import { folderSections, looseChannels, sectionKey } from "./channel-sections.ts";
import type { ChannelActions } from "./use-channel-menu.ts";
import { ChannelFolderItem } from "./channel-folder.tsx";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ChannelName } from "../../sdk/index.ts";
import { FolderRows } from "./folder-rows.tsx";
import { NavList } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { UnreadCounts } from "../../unread/index.ts";

const TEXT = { channels: "Channels" } as const;

interface FolderListProps {
  readonly actions: ChannelActions;
  readonly view: ChannelLayoutView;
  readonly open: ChannelName | null;
  readonly counts: ReadonlyMap<ChannelName, UnreadCounts>;
}

export function FolderList(props: FolderListProps): ReactNode {
  const { counts, view } = props;
  return (
    <NavList label={TEXT.channels}>
      <FolderRows actions={props.actions} channels={looseChannels(view.sections)} counts={counts} open={props.open} />
      {folderSections(view.sections).map((section) => (
        <ChannelFolderItem
          actions={props.actions}
          counts={counts}
          key={sectionKey(section)}
          open={props.open}
          section={section}
          view={view}
        />
      ))}
    </NavList>
  );
}
