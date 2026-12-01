import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ReactNode } from "react";
import { SmallIcon } from "./small-icon.tsx";
import { useCallback } from "react";
import { withoutFolder } from "./channel-sections.ts";

interface FolderDeleteButtonProps {
  readonly folder: ChannelFolder;
  readonly view: ChannelLayoutView;
}

const TEXT = { remove: (name: string) => `Delete folder ${name}` } as const;

export function FolderDeleteButton(props: FolderDeleteButtonProps): ReactNode {
  const { folder, view } = props;
  const handleRemove = useCallback(() => {
    view.change(withoutFolder({ folder: folder.id, layout: view.layout }));
  }, [folder, view]);
  return (
    <button
      aria-label={TEXT.remove(folder.name)}
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground max-md:h-11 max-md:w-11"
      onClick={handleRemove}
      title={TEXT.remove(folder.name)}
      type="button"
    >
      <SmallIcon shape="close" />
    </button>
  );
}
