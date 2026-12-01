import { folderSections, looseChannels, sectionKey } from "./channel-sections.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import { LayoutLoading } from "./layout-loading.tsx";
import { LooseDropZone } from "./loose-drop-zone.tsx";
import { NavList } from "../../design-system/layout.tsx";
import { NewFolderButton } from "./new-folder-button.tsx";
import { OrganizedChannelRow } from "./organized-channel-row.tsx";
import { OrganizedFolder } from "./organized-folder.tsx";
import type { ReactNode } from "react";
import { useChannelDrag } from "./use-channel-drag.ts";

const TEXT = { channels: "Channels" } as const;

interface OrganizedChannelsProps {
  readonly view: ChannelLayoutView;
}

export function OrganizedChannels(props: OrganizedChannelsProps): ReactNode {
  const { view } = props;
  const drag = useChannelDrag(view);
  if (!view.loaded) {
    return <LayoutLoading />;
  }
  return (
    <>
      <NavList label={TEXT.channels}>
        <LooseDropZone drag={drag} />
        {looseChannels(view.sections).map((channel) => (
          <OrganizedChannelRow channel={channel} drag={drag} key={channel} />
        ))}
        {folderSections(view.sections).map((section) => (
          <OrganizedFolder drag={drag} key={sectionKey(section)} section={section} view={view} />
        ))}
      </NavList>
      <NewFolderButton view={view} />
    </>
  );
}
