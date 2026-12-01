import type { ChannelDrag } from "./use-channel-drag.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ChannelSection } from "./channel-sections.ts";
import { FolderEditor } from "./folder-editor.tsx";
import { OrganizedChannelRow } from "./organized-channel-row.tsx";
import type { ReactNode } from "react";
import { fadedMark } from "./drop-mark.ts";

interface OrganizedFolderProps {
  readonly section: ChannelSection;
  readonly drag: ChannelDrag;
  readonly view: ChannelLayoutView;
}

export function OrganizedFolder(props: OrganizedFolderProps): ReactNode {
  const { drag, section } = props;
  const { folder } = section;
  if (folder === null) {
    return null;
  }
  return (
    <li className={`flex flex-col gap-0.5 pt-1 ${fadedMark({ key: `folder:${folder.id}`, shown: drag.shown })}`}>
      <FolderEditor drag={drag} folder={folder} view={props.view} />
      <ul aria-label={folder.name} className="ml-4 flex flex-col gap-0.5">
        {section.channels.map((channel) => (
          <OrganizedChannelRow channel={channel} drag={drag} key={channel} />
        ))}
      </ul>
    </li>
  );
}
