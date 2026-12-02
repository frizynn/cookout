import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import { FolderDeleteButton } from "./folder-delete-button.tsx";
import type { ReactNode } from "react";
import { SmallIcon } from "./small-icon.tsx";
import { useCallback } from "react";

interface FolderActionsProps {
  readonly folder: ChannelFolder;
  readonly view: ChannelLayoutView;
}

const TEXT = { rename: (name: string) => `Rename folder ${name}` } as const;

export function FolderActions(props: FolderActionsProps): ReactNode {
  const { folder, view } = props;
  const handleRename = useCallback(() => {
    view.rename(folder.id);
  }, [folder, view]);
  return (
    <span className="mr-1 flex shrink-0 items-center opacity-0 group-hover/folder:opacity-100 focus-within:opacity-100 max-md:hidden">
      <button
        aria-label={TEXT.rename(folder.name)}
        className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground"
        onClick={handleRename}
        title={TEXT.rename(folder.name)}
        type="button"
      >
        <SmallIcon shape="pencil" />
      </button>
      <FolderDeleteButton folder={folder} view={view} />
    </span>
  );
}
