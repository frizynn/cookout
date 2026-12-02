import { useFocusedField, useFolderName } from "./use-folder-name.ts";
import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ReactNode } from "react";
import { channelLayoutRules } from "../../channels/index.ts";

interface FolderNameFieldProps {
  readonly folder: ChannelFolder;
  readonly view: ChannelLayoutView;
  readonly focused: boolean;
}

const TEXT = { name: "Folder name" } as const;

export function FolderNameField(props: FolderNameFieldProps): ReactNode {
  const naming = useFolderName(props);
  const handleBlur = naming.keep;
  const handleChange = naming.change;
  const handleKeyDown = naming.key;
  const focusField = useFocusedField(props.focused);
  return (
    <input
      aria-label={TEXT.name}
      className="min-w-0 flex-1 rounded border border-border bg-transparent px-2 py-1 text-[13px] font-semibold text-foreground max-md:text-[16px]"
      maxLength={channelLayoutRules.folderName.maximum}
      onBlur={handleBlur}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      ref={focusField}
      value={naming.name}
    />
  );
}
