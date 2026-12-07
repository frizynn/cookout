import { HOSTED_MENU_ICONS } from "./hosted-menu-icons.ts";
import { LogOutIcon } from "./log-out-icon.tsx";

import { RevokeIcon } from "./revoke-icon.tsx";

export const SESSION_MENU_ICONS = {
  ...HOSTED_MENU_ICONS,
  "log-out": LogOutIcon,
  revoke: RevokeIcon,
} as const;
