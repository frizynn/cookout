import { DismissIcon } from "./dismiss-icon.tsx";
import { FileIcon } from "./file-icon.tsx";
import { PauseIcon } from "./pause-icon.tsx";
import { PlayIcon } from "./play-icon.tsx";
import { PlusIcon } from "./plus-icon.tsx";
import { RotateIcon } from "./rotate-icon.tsx";
import { ShareIcon } from "./share-icon.tsx";

export const HOSTED_MENU_ICONS = {
  add: PlusIcon,
  dismiss: DismissIcon,
  open: FileIcon,
  pause: PauseIcon,
  resume: PlayIcon,
  share: ShareIcon,
  undo: RotateIcon,
} as const;
