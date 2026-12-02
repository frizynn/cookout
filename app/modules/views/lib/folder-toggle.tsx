import type { ChannelFolder, FolderId } from "../../channels/index.ts";
import type { MouseEvent, ReactNode } from "react";
import { SmallIcon } from "./small-icon.tsx";
import { useCallback } from "react";

interface FolderToggleProps {
  readonly folder: ChannelFolder;
  readonly open: boolean;
  readonly marked: boolean;
  readonly onToggle: (folder: FolderId) => void;
  readonly onPointerDown: (event: MouseEvent<HTMLElement>) => void;
}

const TEXT = { unread: ", unread" } as const;

function textOf(marked: boolean): string {
  if (marked) {
    return "text-foreground";
  }
  return "text-muted-foreground";
}

export function FolderToggle(props: FolderToggleProps): ReactNode {
  const { folder, onToggle } = props;
  const handleToggle = useCallback(() => {
    onToggle(folder.id);
  }, [folder, onToggle]);
  const unread = props.marked && !props.open;
  const handlePointerDown = props.onPointerDown;
  return (
    <button
      aria-expanded={props.open}
      className={`flex flex-1 items-center gap-[8px] rounded-[10px] px-[8px] pt-[8px] pb-[4px] text-[12.5px] leading-[1.4] font-normal hover:text-foreground max-md:min-h-11 max-md:gap-3 max-md:px-3 max-md:text-[15px] ${textOf(props.marked)}`}
      data-look="folder"
      onClick={handleToggle}
      onPointerDown={handlePointerDown}
      type="button"
    >
      <SmallIcon shape="open" turned={!props.open} />
      <span className="flex-1 truncate text-left">{folder.name}</span>
      {unread && <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-link" />}
      {unread && <span className="sr-only">{TEXT.unread}</span>}
    </button>
  );
}
